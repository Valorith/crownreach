"""Build the two portable Fieldworks 03 archives from their explicit source lists."""
import hashlib
import json
import subprocess
import sys
from html import escape
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "art/fieldworks-03"
MANIFEST = ART / "manifest.json"
PROOFS = ROOT / "outputs/fieldworks-03"
MODELS = json.loads(MANIFEST.read_bytes())["models"]


def digest(data):
    return hashlib.sha256(data).hexdigest()


def archive(path, entries):
    with ZipFile(path, "x") as target:
        for name, data in sorted(entries.items()):
            member = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            member.compress_type = ZIP_DEFLATED
            target.writestr(member, data)
    with ZipFile(path) as check:
        assert check.testzip() is None
        assert all(check.read(name) == data for name, data in entries.items())


def gallery():
    rows = []
    for item in MODELS:
        name, pack, region = (escape(item[k]) for k in ("name", "category", "region"))
        icon = escape(item["iconFile"])
        rows.append(f'<article><h2>{name}</h2><p>{pack} · {region}</p>'
                    f'<img src="{icon}" width="72" alt="{name}"><div>'
                    f'<img src="{icon}" width="24" alt=""><img src="{icon}" width="32" alt="">'
                    f'</div><a href="{escape(item["file"])}">Open GLB</a> · '
                    f'<a href="{icon}">Open icon</a></article>')
    return ("""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Working Waterfront · Crownreach</title><style>
body{margin:2em auto;padding:0 1em;max-width:65em;background:#faf6ea;color:#38382e;font:1em system-ui}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(12em,1fr));gap:1em}
article{border-top:2px solid #8d806a;padding:.4em}h2{font-size:1.1em}input{margin:0 0 1em;padding:.5em}a{color:#255c57}
</style><h1>Working Waterfront</h1><label>Find a name, pack or region <input type="search" id="filter"></label><main>"""
            + "".join(rows) + """</main><script>document.getElementById('filter').oninput=e=>{
for(const item of document.querySelectorAll('article'))item.hidden=!item.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())}</script></html>""").encode()


def main(dest):
    sources = ["art/fieldworks-01/workshop.mjs", "art/fieldworks-03/models.mjs",
               "world/waterfront-marks.js", "art/fieldworks-03/README.md", "art/COVERAGE.md"]
    source = {s: (ROOT / s).read_bytes() for s in sources}
    source["package.json"] = b'{"private":true,"type":"module","dependencies":{"three":"0.180.0"}}\n'
    exports = {"index.html": gallery(), "manifest.json": MANIFEST.read_bytes(), "README.md": (ART / "README.md").read_bytes()}
    for item in MODELS:
        for path, sha in [("file", "sha256"), ("iconFile", "iconSha256")]:
            name = item[path]
            data = (ART / name).read_bytes()
            if digest(data) != item[sha]:
                raise ValueError(name + " differs from the manifest")
            exports[name] = data
    evidence = {name: (PROOFS / name).read_bytes() for name in
                ["working-waterfront.png", "board-desktop.png", "editor-390.png"]}
    dest.mkdir(parents=True, exist_ok=False)
    archive(dest / "editable-source.zip", source)
    archive(dest / "game-ready.zip", exports)
    for name, data in evidence.items():
        (dest / name).write_bytes(data)
    (dest / "manifest.json").write_bytes(MANIFEST.read_bytes())
    record = {p.name: {"bytes": p.stat().st_size, "sha256": digest(p.read_bytes())} for p in sorted(dest.iterdir())}
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    (dest / "CHECKPOINT.json").write_text(json.dumps({"revision": head, "files": record}, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(record, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
