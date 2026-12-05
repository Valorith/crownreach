"""Compare exact local Worker builds with equivalent reproducible deployment tar.gz files."""
import argparse
import ast
import base64
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tarfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_BASE = "d920e1eebece08adcd5e58f37f38982782267120"
V12_ENVELOPE = 2760228  # Rebuilt normalized v12 package (72df488), not a Sites vendor quota.


def archive_bytes(files):
    tar = io.BytesIO()
    with tarfile.open(fileobj=tar, mode="w", format=tarfile.USTAR_FORMAT) as archive:
        for name, data in sorted(files.items()):
            entry = tarfile.TarInfo(name)
            entry.size = len(data)
            entry.mtime = 0
            archive.addfile(entry, io.BytesIO(data))
    return gzip.compress(tar.getvalue(), compresslevel=6, mtime=0)


def archive_size(files):
    return len(archive_bytes(files))


def enforce_v12(size):
    headroom = V12_ENVELOPE - size
    if headroom < 0:
        raise SystemExit(f'FAIL: normalized candidate exceeds the successful v12 envelope by {-headroom:,} bytes.')
    return headroom


def export_candidate(target, measured, *, local_comparison=False):
    # Read once, validate exact contents, then materialize those same verified bytes.
    target = target.resolve()
    if not target.is_relative_to((ROOT / 'outputs').resolve()) or not target.name.endswith(('.tar.gz', '.tgz')):
        raise SystemExit('Choose a new .tar.gz or .tgz file under the project outputs directory.')
    if local_comparison and not target.name.endswith('.local-qa.tgz'):
        raise SystemExit('Use a .local-qa.tgz filename for a measured local comparison.')
    files = {p.relative_to(ROOT/'dist').as_posix():p.read_bytes() for p in (ROOT/'dist').rglob('*') if p.is_file()}
    tracked = subprocess.check_output(['git','ls-files','drizzle'],cwd=ROOT,text=True).splitlines()
    expected = {'.openai/'+name:(ROOT/name).read_bytes() for name in tracked}
    expected['.openai/hosting.json'] = (ROOT/'.openai/hosting.json').read_bytes()
    if set(files) != set(expected) | {'server/index.js'} or any(files[key] != data for key,data in expected.items()):
        raise SystemExit('Deployment tree differs from the registered source manifest or migration files.')
    if hashlib.sha256(files['server/index.js']).hexdigest() != measured['worker_sha256']:
        raise SystemExit('Worker changed during measurement. Rebuild and repeat the gate.')
    package = archive_bytes(files)
    if not local_comparison:
        enforce_v12(len(package))
    if len(package) != measured['deployment_tgz']:
        raise SystemExit('Deployment inputs changed during measurement.')
    with tarfile.open(fileobj=io.BytesIO(package), mode='r:gz') as archive:
        if archive.getnames() != sorted(files) or any(
            not member.isfile() or archive.extractfile(member).read() != files[member.name] for member in archive
        ):
            raise SystemExit('Archive member verification failed.')
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        if not target.is_file() or target.read_bytes() != package:
            raise SystemExit('Existing archive differs. Use a distinct output name.')
    else:
        with target.open('xb') as output:
            output.write(package)
    return {'path':str(target),'bytes':len(package),'sha256':hashlib.sha256(package).hexdigest(),'members':sorted(files)}


def verify_native_archive(path):
    """Compare the native packager's dist tree with the local build, independently of gzip metadata."""
    dist = ROOT / 'dist'
    expected = {p.relative_to(ROOT).as_posix():p for p in dist.rglob('*') if p.is_file()}
    with tarfile.open(path, 'r:gz') as package:
        seen = set()
        for entry in package:
            if entry.isdir():
                continue
            if entry.name not in expected or entry.name in seen or not entry.isfile():
                raise SystemExit('Unexpected native archive entry: ' + entry.name)
            if package.extractfile(entry).read() != expected[entry.name].read_bytes():
                raise SystemExit('Native archive payload differs: ' + entry.name)
            seen.add(entry.name)
        if seen != set(expected):
            raise SystemExit('Native archive is missing entries: ' + str(sorted(set(expected) - seen)))
    return {'bytes':path.stat().st_size, 'sha256':hashlib.sha256(path.read_bytes()).hexdigest(), 'files':len(seen)}


def restore_coordinates(packed, length, spans):
    """Independent verifier for the vertex-reuse representation in the bundled Worker."""
    assert 0 < len(spans) <= 64 and len(spans) % 2 == 0
    out = bytearray(length)
    source = target = 0
    for start, count in zip(spans[::2], spans[1::2]):
        assert int(start) == start and int(count) == count
        start, count = int(start), int(count)
        assert target <= start and start % 4 == 0 and count > 0 and start + 12 * count <= length
        prefix = start - target
        assert source + prefix <= len(packed)
        out[target:start] = packed[source:source + prefix]
        source += prefix
        for axis in range(3):
            words, = struct.unpack_from('<I', packed, source)
            source += 4
            refs = source + 4 * words
            assert 0 < words <= count and refs + 2 * count <= len(packed)
            literal = 0
            for i in range(count):
                distance = packed[refs+i] + 256 * packed[refs+count+i]
                at = start + 12*i + 4*axis
                assert distance <= i
                if distance:
                    prior = at - 12 * distance
                    out[at:at+4] = out[prior:prior+4]
                else:
                    assert literal < words
                    out[at:at+4] = bytes(packed[source+p*words+literal] for p in range(4))
                    literal += 1
            assert literal == words
            source = refs + 2 * count
        target = start + 12 * count
    assert len(packed)-source == length-target
    out[target:] = packed[source:]
    return out


def measure(root):
    dist = root / "dist"
    files = {p.relative_to(dist).as_posix(): p.read_bytes() for p in dist.rglob("*") if p.is_file()}
    js = files["server/index.js"]
    media = {}
    # Inspect the compiled byte literals, then decode and compare with actual exports.
    pattern = rb'"/catalog/(originals|miniatures)/([^"]+\.(?:glb|png))"\s*:\s*\[\s*"[^"]+"\s*,\s*(?:"([A-Za-z0-9+/=]+)"|(\d+))'
    removed = []
    pages = {}
    page_chars = 0
    for match in re.finditer(rb'(?<=[{,])\s*"?(\d+)"?\s*:\s*"(H4sI[A-Za-z0-9+/=]+)"', js):
        key, encoded = match.groups()
        assert key not in pages
        pages[key] = gzip.decompress(base64.b64decode(encoded, validate=True))
        assert len(pages[key]) <= 131072
        removed.append(match.span(2))
        page_chars += len(encoded)
    inline_glb_json = 0
    for match in re.finditer(pattern, js):
        branch, raw_name, encoded, page = match.groups()
        name = raw_name.decode()
        data = pages[page] if page is not None else base64.b64decode(encoded, validate=True)
        if branch == b"originals":
            data = gzip.decompress(data) if page is None and data[:2] == b"\x1f\x8b" else data
            codec = re.match(rb'\s*,\s*"(index-delta-gzip|vertex-reuse-gzip|vertex-body-gzip|vertex-page-gzip|vertex-layers-gzip)"\s*,\s*([\d.eE+-]+)\s*,\s*"([a-f0-9]{64})"\s*,\s*(\[[\d,\s.eE+-]+\])', js[match.end():match.end()+1024])
            if codec:
                kind, length, digest, encoded_ranges = codec.groups()
                length = json.loads(length)
                assert int(length) == length and 32 <= length <= 384*1024
                if kind in (b'vertex-reuse-gzip', b'vertex-body-gzip', b'vertex-page-gzip', b'vertex-layers-gzip'):
                    at = match.end() + codec.end()
                    coords = re.match(rb'\s*,\s*(\[[\d,\s.eE+-]*\])', js[at:at+1024])
                    assert coords and (page is not None or len(data) <= length)
                    spans = json.loads(coords[1])
                    if kind in (b'vertex-body-gzip', b'vertex-page-gzip', b'vertex-layers-gzip'):
                        at += coords.end()
                        # esbuild quotes these UTF-8 glTF JSON strings as JS literals.
                        header = re.match(rb"""\s*,\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')""", js[at:at+4*65536+16])
                        assert header, name
                        if kind == b'vertex-page-gzip':
                            offsets = re.match(rb',\s*([\d.eE+-]+),\s*([\d.eE+-]+),\s*([\d.eE+-]+)\s*\]',js[at+header.end():at+header.end()+100])
                            start, span, total_len = [int(float(x)) for x in offsets.groups()]
                            assert page is not None and 0 <= start < start+span <= total_len == len(data)
                            data = data[start:start+span]
                        elif kind == b'vertex-layers-gzip':
                            offsets = re.match(rb',\s*(\[[\d,\s.eE+-]+\]),\s*([\d.eE+-]+),\s*([\d.eE+-]+)\s*\]',js[at+header.end():at+header.end()+200])
                            assert offsets and page is not None
                            slices = json.loads(offsets[1])
                            span, total_len = map(json.loads, offsets.groups()[1:])
                            assert 0 < len(slices) <= 6 and len(slices) % 2 == 0
                            assert total_len == len(data) and 0 < span <= length
                            fragments = []
                            end = 0
                            for pos, count in zip(slices[::2],slices[1::2]):
                                assert int(pos) == pos and int(count) == count and end <= pos < pos+count <= total_len
                                end = int(pos+count)
                                fragments.append(data[int(pos):end])
                            data = b''.join(fragments)
                            assert len(data) == span
                        chunk = ast.literal_eval(header[1].decode('ascii')).encode('utf-16', 'surrogatepass').decode('utf-16').encode('utf-8')
                        assert 0 < len(chunk) <= min(65536, length-28) and len(chunk) % 4 == 0
                        data = (struct.pack('<5I', 0x46546c67, 2, int(length), len(chunk), 0x4e4f534a)
                                + chunk + struct.pack('<2I', int(length)-28-len(chunk), 0x004e4942) + data)
                        removed.append((at+header.start(1)+1, at+header.end(1)-1))
                        inline_glb_json += len(chunk)
                    if spans or kind == b'vertex-reuse-gzip':
                        data = restore_coordinates(data, int(length), spans)
                assert len(data) == length
                numbers = json.loads(encoded_ranges)
                assert all(isinstance(n, (int, float)) and n == int(n) for n in numbers)
                ranges = [int(n) for n in numbers]
                assert 0 < len(ranges) <= 32 and len(ranges) % 2 == 0
                data = bytearray(data)
                last = 0
                for start, count in zip(ranges[::2], ranges[1::2]):
                    end = start + 2 * count
                    assert start >= last and start % 2 == 0 and count > 0 and end <= len(data)
                    for at in range(start+2, end, 2):
                        prev, delta = struct.unpack_from("<HH", data, at-2)
                        struct.pack_into("<H", data, at, (prev+delta) & 65535)
                    last = end
                assert hashlib.sha256(data).hexdigest() == digest.decode()
            candidates = list((root / "art").glob("fieldworks-*/models/" + name))
        else:
            candidates = [root / "art/fieldworks-02/previews" / name]
        assert len(candidates) == 1 and data == candidates[0].read_bytes(), name
        media[name] = len(encoded or b"")
        if encoded:
            removed.append(match.span(3))
    expected = len(list((root / "art").glob("fieldworks-*/models/*.glb")))
    assert sum(name.endswith(".glb") for name in media) == expected
    assert sum(name.endswith(".png") for name in media) == 14
    stripped = bytearray(js)
    for a,b in sorted(removed,reverse=True):
        del stripped[a:b]
    total = archive_size(files)
    return {"worker": len(js), "worker_sha256": hashlib.sha256(js).hexdigest(),
            "deployment_tgz": total, "deployment_files": len(files), "GLBs":expected, "PNGs":14,
            "inline_binary_chars":page_chars+sum(media.values()), "inline_glb_json_bytes":inline_glb_json,
            "tgz_attributable_to_GLB_and_PNG": total-archive_size({**files,"server/index.js":bytes(stripped)})}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default=DEFAULT_BASE)
    parser.add_argument('--gate-v12', action='store_true', help='Require the exact candidate to fit the observed successful v12 normalized archive size.')
    parser.add_argument('--write-archive', type=Path, help='Write the verified local dist tar.gz under outputs; always applies the v12 gate.')
    parser.add_argument('--local-archive', type=Path, help='Verify and retain the exact local comparison archive, reporting its signed margin against v12. No publication.')
    parser.add_argument('--native-archive', type=Path, help='Check the output of the local native Sites packager against dist byte-for-byte.')
    parser.add_argument('--report', type=Path, help='Write a machine-readable measurement under outputs.')
    parser.add_argument('--rejoin-baseline', action='store_true', help='Exercise a synthetic saved world across the selected baseline, candidate, and rollback.')
    parser.add_argument('--prototype', type=Path, help='Measure a separate local prototype Worker with the same 12 non-Worker deployment files.')
    parser.add_argument('--rejoin-v14', action='store_true', help='Open a v14 save with both Workers on the same synthetic database.')
    args = parser.parse_args()
    base = subprocess.check_output(['git','rev-parse','--verify',args.base+'^{commit}'], cwd=ROOT, text=True).strip()
    if args.local_archive and args.write_archive:
        parser.error('Choose either a local comparison archive or a release-gated archive.')
    if args.report:
        args.report = args.report.resolve()
        if not args.report.is_relative_to((ROOT/'outputs').resolve()) or args.report.suffix != '.json':
            parser.error('Choose a JSON report under outputs.')
    # Restore just the tracked build inputs belonging to the comparison revision.
    inputs = json.loads((ROOT / ".crownreach/site-source-files.json").read_bytes())
    tracked = set(subprocess.check_output(["git","ls-tree","-r","--name-only",base],cwd=ROOT,text=True).splitlines())
    names = sorted(set(inputs) & tracked)
    with tempfile.TemporaryDirectory(dir=ROOT / "outputs", prefix="fieldworks-size-") as name:
        prior = Path(name)
        # The full art manifest exceeds the Windows command-line length limit.
        for start in range(0, len(names), 128):
            archive = subprocess.check_output(["git", "archive", "--format=tar", base, "--", *names[start:start+128]], cwd=ROOT)
            with tarfile.open(fileobj=io.BytesIO(archive)) as source:
                source.extractall(prior, filter="data")
        # Reproduce the package paths emitted in esbuild's module comments as well as the runtime bytes.
        dependency_files = ["three/LICENSE", "three/build/three.module.min.js", "three/build/three.core.min.js",
                            "oauth4webapi/package.json", "oauth4webapi/build/index.js",
                            "openid-client/package.json", "openid-client/build/index.js"]
        for rel in dependency_files:
            dest = prior / "node_modules" / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / "node_modules" / rel, dest)
        subprocess.run(["node","scripts/build-site-world.mjs"],cwd=prior,check=True)
        old = measure(prior)
        if args.rejoin_v14:
            assert base == "f0907120681ce78477965477ab4dd05593f9b62b"
        if args.rejoin_v14 or args.rejoin_baseline:
            subprocess.run(["node","tests/hearths-rejoin.mjs",str(prior / "dist/server/index.js"),base],cwd=ROOT,check=True)
    new = measure(ROOT)
    result = {"baseline_revision":base, "baseline":old, "candidate":new,
              "delta":{k:new[k]-old[k] for k in new if isinstance(new[k],int)}}
    if args.native_archive:
        result['native_local_archive'] = verify_native_archive(args.native_archive)
    if args.prototype:
        dist = ROOT / 'dist'
        files = {p.relative_to(dist).as_posix():p.read_bytes() for p in dist.rglob('*') if p.is_file()}
        js = args.prototype.read_bytes()
        files['server/index.js'] = js
        result['prototype_comparable_envelope'] = {'worker':len(js),'deployment_tgz':archive_size(files),
                                                   'worker_sha256':hashlib.sha256(js).hexdigest()}
    if args.gate_v12 or args.write_archive:
        result['v12_headroom'] = enforce_v12(new['deployment_tgz'])
    if args.write_archive:
        result['verified_local_archive'] = export_candidate(args.write_archive,new)
    if args.local_archive:
        result['local_comparison_archive'] = export_candidate(args.local_archive,new,local_comparison=True)
        result['v12_headroom'] = V12_ENVELOPE - new['deployment_tgz']
    if args.report:
        report = dict(result)
        for key in ('local_comparison_archive', 'verified_local_archive'):
            if key in report:
                report[key] = {k:v for k,v in report[key].items() if k != 'path'}
        args.report.write_bytes((json.dumps(report, indent=2)+'\n').encode())
    print(json.dumps(result,indent=2))


if __name__ == "__main__":
    main()
