"""Compare exact local Worker builds with equivalent reproducible deployment tar.gz files."""
import argparse
import base64
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import shutil
import subprocess
import tarfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_BASE = "d920e1eebece08adcd5e58f37f38982782267120"


def archive_size(files):
    tar = io.BytesIO()
    with tarfile.open(fileobj=tar, mode="w", format=tarfile.USTAR_FORMAT) as archive:
        for name, data in sorted(files.items()):
            entry = tarfile.TarInfo(name)
            entry.size = len(data)
            entry.mtime = 0
            archive.addfile(entry, io.BytesIO(data))
    return len(gzip.compress(tar.getvalue(), compresslevel=6, mtime=0))


def measure(root):
    dist = root / "dist"
    files = {p.relative_to(dist).as_posix(): p.read_bytes() for p in dist.rglob("*") if p.is_file()}
    js = files["server/index.js"]
    media = {}
    # Inspect the compiled byte literals, then decode and compare with actual exports.
    pattern = rb'"/catalog/(originals|miniatures)/([^"]+\.(?:glb|png))"\s*:\s*\[\s*"[^"]+"\s*,\s*"([A-Za-z0-9+/=]+)"'
    removed = []
    for match in re.finditer(pattern, js):
        branch, raw_name, encoded = match.groups()
        name = raw_name.decode()
        data = base64.b64decode(encoded, validate=True)
        if branch == b"originals":
            data = gzip.decompress(data) if data[:2] == b"\x1f\x8b" else data
            candidates = list((root / "art").glob("fieldworks-*/models/" + name))
        else:
            candidates = [root / "art/fieldworks-02/previews" / name]
        assert len(candidates) == 1 and data == candidates[0].read_bytes(), name
        media[name] = len(encoded)
        removed.append(match.span(3))
    expected = len(list((root / "art").glob("fieldworks-*/models/*.glb")))
    assert sum(name.endswith(".glb") for name in media) == expected
    assert sum(name.endswith(".png") for name in media) == 14
    stripped = bytearray(js)
    for a,b in reversed(removed):
        del stripped[a:b]
    total = archive_size(files)
    return {"worker": len(js), "worker_sha256": hashlib.sha256(js).hexdigest(),
            "deployment_tgz": total, "deployment_files": len(files), "GLBs":expected, "PNGs":14,
            "inline_binary_chars":sum(media.values()),
            "tgz_attributable_to_GLB_and_PNG": total-archive_size({**files,"server/index.js":bytes(stripped)})}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default=DEFAULT_BASE)
    parser.add_argument('--prototype', type=Path, help='Measure a separate local prototype Worker with the same 12 non-Worker deployment files.')
    args = parser.parse_args()
    base = subprocess.check_output(['git','rev-parse','--verify',args.base+'^{commit}'], cwd=ROOT, text=True).strip()
    # Restore just the tracked build inputs belonging to the comparison revision.
    inputs = json.loads((ROOT / ".crownreach/site-source-files.json").read_bytes())
    tracked = set(subprocess.check_output(["git","ls-tree","-r","--name-only",base],cwd=ROOT,text=True).splitlines())
    names = sorted(set(inputs) & tracked)
    archive = subprocess.check_output(["git","archive","--format=tar",base,"--",*names],cwd=ROOT)
    with tempfile.TemporaryDirectory(dir=ROOT / "outputs", prefix="fieldworks-size-") as name:
        prior = Path(name)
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
    new = measure(ROOT)
    result = {"baseline_revision":base, "baseline":old, "candidate":new,
              "delta":{k:new[k]-old[k] for k in new if isinstance(new[k],int)}}
    if args.prototype:
        dist = ROOT / 'dist'
        files = {p.relative_to(dist).as_posix():p.read_bytes() for p in dist.rglob('*') if p.is_file()}
        js = args.prototype.read_bytes()
        files['server/index.js'] = js
        result['prototype_comparable_envelope'] = {'worker':len(js),'deployment_tgz':archive_size(files),
                                                   'worker_sha256':hashlib.sha256(js).hexdigest()}
    print(json.dumps(result,indent=2))


if __name__ == "__main__":
    main()
