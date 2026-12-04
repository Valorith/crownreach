"""Split the verified full art archive for the existing private Drive folder structure."""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

out = Path(__file__).resolve().parents[1] / "outputs" / "crownreach-art-02"
full = out / "Crownreach-Fieldworks-02.zip"
with ZipFile(full) as source:
    checks = dict(line.split("  ", 1)[::-1] for line in source.read("SHA256SUMS.txt").decode().splitlines())
    for name, digest in checks.items():
        assert hashlib.sha256(source.read(name)).hexdigest() == digest
    groups = {
        "editable-sources": [n for n in checks if n.startswith(("world/", "public/", "embedded-geometry/")) or
                             n in ("art/fieldworks-01/workshop.mjs", "art/fieldworks-02/models.mjs",
                                   "art/fieldworks-02/variant-marks.mjs", "art/fieldworks-02/README.md",
                                   "art/fieldworks-02/proof.mjs", "art/fieldworks-02/pack.mjs")],
        "game-exports": [n for n in checks if n.startswith(("art/fieldworks-02/models/", "icons/"))],
    }
    handoff = {}
    for title, members in groups.items():
        dest = out / f"Crownreach-Fieldworks-02-{title}.zip"
        with ZipFile(dest, "w") as archive:
            for name in sorted(members):
                info = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
                info.compress_type = ZIP_DEFLATED
                archive.writestr(info, source.read(name))
        with ZipFile(dest) as archive:
            assert archive.testzip() is None
            assert all(hashlib.sha256(archive.read(n)).hexdigest() == checks[n] for n in members)
        data = dest.read_bytes()
        handoff[dest.name] = {"bytes": len(data), "files": len(members), "sha256": hashlib.sha256(data).hexdigest()}
    for name in ["manifest.json", "icon-sheet.png", "art/fieldworks-02/fieldworks-02.png"]:
        handoff[name] = {"bytes": len(source.read(name)), "sha256": checks[name]}
    (out / "Drive-handoff.json").write_text(json.dumps(handoff, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(handoff, indent=2))
