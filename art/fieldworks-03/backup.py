"""Build the two portable art archives from their explicit source lists."""
import hashlib
import json
import subprocess
from tempfile import TemporaryDirectory
import sys
from html import escape
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
LANDING = "--landing" in sys.argv[1:]
PILOTAGE = "--pilotage" in sys.argv[1:]
HEARTHS = "--hearths" in sys.argv[1:]
BUYERS_QUAY = "--buyers-quay" in sys.argv[1:]
MARKET_DAY = "--market-day" in sys.argv[1:]
HUSBANDRY = "--husbandry" in sys.argv[1:]
FARMSTEAD = "--farmstead" in sys.argv[1:]
SOUNDINGS = "--soundings" in sys.argv[1:]
ROADSTEAD = "--roadstead" in sys.argv[1:]
OPENWATER = HEARTHS or BUYERS_QUAY or MARKET_DAY or HUSBANDRY or FARMSTEAD or SOUNDINGS or ROADSTEAD or "--openwater" in sys.argv[1:]
PACK = "fieldworks-13" if HEARTHS else "fieldworks-12" if BUYERS_QUAY else "fieldworks-11" if MARKET_DAY else "fieldworks-10" if HUSBANDRY else "fieldworks-09" if FARMSTEAD else "fieldworks-08" if SOUNDINGS else "fieldworks-07" if ROADSTEAD else "fieldworks-06" if OPENWATER else "fieldworks-05" if PILOTAGE else "fieldworks-04" if LANDING else "fieldworks-03"
ART = ROOT / "art" / PACK
MANIFEST = ART / "manifest.json"
PROOFS = ROOT / "outputs" / PACK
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
    previews = json.loads((PROOFS / "gallery-previews.json").read_bytes()) if OPENWATER else {}
    rows = []
    for item in MODELS:
        name, pack, region = (escape(item[k]) for k in ("name", "category", "region"))
        if item.get("subfleet"):
            pack += " / " + escape(item["subfleet"].title())
        icon = escape(item["iconFile"])
        portrait = f'<img src="{icon}" width="72" alt="{name}">'
        if OPENWATER:
            image = previews[item["id"]]
            assert image.startswith("data:image/webp;base64,")
            portrait = f'<img src="{image}" width="200" style="max-width:100%" alt="{name} model">'
        rows.append(f'<article><h2>{name}</h2><p>{pack} Â· {region}</p>'
                    f'{portrait}<div>'
                    f'<img src="{icon}" width="24" alt=""><img src="{icon}" width="32" alt="">'
                    f'</div><a href="{escape(item["file"])}">Open GLB</a> Â· '
                    f'<a href="{icon}">Open icon</a></article>')
    return ("""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Working Waterfront Â· Crownreach</title><style>
body{margin:2em auto;padding:0 1em;max-width:65em;background:#faf6ea;color:#38382e;font:1em system-ui}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(12em,1fr));gap:1em}
article{border-top:2px solid #8d806a;padding:.4em}h2{font-size:1.1em}input{margin:0 0 1em;padding:.5em}a{color:#255c57}
</style><h1>Working Waterfront</h1><label>Find a name, pack or region <input type="search" id="filter"></label><main>"""
            + "".join(rows) + """</main><script>document.getElementById('filter').oninput=e=>{
for(const item of document.querySelectorAll('article'))item.hidden=!item.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())}</script></html>""").encode()


def main(dest):
    sources = ["art/fieldworks-01/workshop.mjs", "art/fieldworks-03/models.mjs",
               "world/waterfront-marks.js", "art/fieldworks-03/README.md", "art/COVERAGE.md"]
    if LANDING:
        sources = ["art/fieldworks-01/workshop.mjs", "art/fieldworks-04/models.mjs",
                   "world/landing-pieces.js", "world/landing-marks.js", "art/fieldworks-04/README.md", "art/COVERAGE.md"]
    if PILOTAGE:
        sources = ["art/fieldworks-01/workshop.mjs", "art/fieldworks-05/models.mjs",
                   "art/fieldworks-05/fleet-watch.mjs", "art/fieldworks-05/fleet-trade.mjs",
                   "world/fleet-watch-marks.js", "world/fleet-trade-marks.js", "world/pilotage-marks.js", "world/pilotage-light.js", "art/fieldworks-05/README.md", "art/COVERAGE.md"]
    if OPENWATER:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/openwater-freight.js",
                   "art/fieldworks-06/README.md", "art/fieldworks-06/models.mjs", "art/fieldworks-06/combat.mjs",
                   "art/fieldworks-06/fisheries.mjs", "art/fieldworks-06/transport.mjs",
                   "world/openwater-combat-marks.js", "world/openwater-fish-marks.js", "world/openwater-transport-marks.js"]
    if ROADSTEAD:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/boarding-cutter.js",
                   "world/roadstead-marks.js", "art/fieldworks-07/README.md", "art/fieldworks-07/models.mjs",
                   "art/fieldworks-07/shipyard.mjs", "art/fieldworks-07/service.mjs", "art/fieldworks-07/specialists.mjs"]
    if SOUNDINGS:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "art/fieldworks-07/shipyard.mjs",
                   "world/boarding-cutter.js", "world/cord-cradle.js", "world/soundings-marks.js"]
        sources += ["art/fieldworks-08/" + name for name in
                    ["README.md", "models.mjs", "yard.mjs", "fleet.mjs", "workboats.mjs"]]
    if FARMSTEAD:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/harvest-dray.js",
                   "world/farmstead-marks.js", "art/fieldworks-09/README.md",
                   "art/fieldworks-09/farmstead.mjs", "art/fieldworks-09/models.mjs"]
    if HUSBANDRY:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/grist-hopper.js",
                   "world/croft-marks.js", "world/pasture-marks.js"]
        sources += ["art/fieldworks-10/" + name for name in ["README.md", "models.mjs", "croft.mjs", "pasture.mjs"]]
    if MARKET_DAY:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/salt-counter.js",
                   "world/market-row-marks.js", "world/counting-house-marks.js"]
        sources += ["art/fieldworks-11/" + name for name in ["README.md", "models.mjs", "market-row.mjs", "counting-house.mjs"]]
    if BUYERS_QUAY:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/quay-bid-fan.js",
                   "world/exchange-marks.js", "world/receiving-marks.js"]
        sources += ["art/fieldworks-12/" + name for name in ["README.md", "baseline.json", "models.mjs", "exchange.mjs", "receiving.mjs"]]
    if HEARTHS:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/reedbank-porch.js",
                   "world/inland-home-marks.js", "world/river-home-marks.js", "world/ward-home-marks.js"]
        sources += ["art/fieldworks-13/" + name for name in ["README.md", "models.mjs", "inland.mjs", "riverhomes.mjs", "porches.mjs"]]
    if HEARTHS or BUYERS_QUAY or MARKET_DAY or ROADSTEAD or SOUNDINGS or FARMSTEAD or HUSBANDRY:
        # Enough of the licensed dependency to rebuild offline, without bundling a dependency cache.
        sources += ["node_modules/three/" + name for name in
                    ["LICENSE", "package.json", "build/three.module.js", "build/three.core.js",
                     "examples/jsm/geometries/RoundedBoxGeometry.js"]]
    source = {s: (ROOT / s).read_bytes() for s in sources}
    source["package.json"] = b'{"private":true,"type":"module","dependencies":{"three":"0.180.0"}}\n'
    title = b"Hearths and Lanes" if HEARTHS else b"Buyers' Quay" if BUYERS_QUAY else b"Market Day" if MARKET_DAY else b"Pasture and Mill" if HUSBANDRY else b"Field and Fold" if FARMSTEAD else b"Soundings Fleet" if SOUNDINGS else b"Roadstead Flotilla" if ROADSTEAD else b"Open Water Fleet" if OPENWATER else b"Pilotage and Boatyard" if PILOTAGE else b"Freight Landing" if LANDING else b"Working Waterfront"
    exports = {"index.html": gallery().replace(b"Working Waterfront", title).replace(b"name, pack or region", b"name, fleet or region" if (PILOTAGE or OPENWATER) and not (HEARTHS or BUYERS_QUAY or MARKET_DAY or FARMSTEAD or HUSBANDRY) else b"name, pack or region"), "manifest.json": MANIFEST.read_bytes(), "README.md": (ART / "README.md").read_bytes()}
    for item in MODELS:
        for path, sha in [("file", "sha256"), ("iconFile", "iconSha256")]:
            name = item[path]
            data = (ART / name).read_bytes()
            if digest(data) != item[sha]:
                raise ValueError(name + " differs from the manifest")
            exports[name] = data
    names = (["freight-landing.png", "loaded-1120.png", "delivered-1120.png", "delivered-390.png", "editor-390.png"]
             if LANDING else ["working-waterfront.png", "board-desktop.png", "editor-390.png"])
    if PILOTAGE:
        names = ["harbour-pilotage.png", "gameplay-1120.png", "board-desktop.png", "ship-preview.png", "editor-390.png"]
    if OPENWATER:
        names = ["open-water.png", "salt-sling-voyage.png", "board-desktop.png", "editor-390.png"]
    if ROADSTEAD:
        names = ["roadstead-flotilla.png", "moored-cutter.png", "relief-loaded.png", "board-desktop.png", "editor-390.png"]
    if SOUNDINGS:
        names = ["soundings-fleet.png", "fleet-classes-board.png", "fleet-marks-native.png",
                 "hawser-1120.png", "hawser-390.png", "editor-390.png"]
    if FARMSTEAD:
        names = ["field-and-fold.png", "mill-idle-390.png", "mill-transfer-1120.png", "mill-transfer-390.png", "editor-390.png"]
    if HUSBANDRY:
        names = ["pasture-and-mill.png", "parish-1120.png", "mill-idle-390.png", "mill-transfer-1120.png", "mill-transfer-390.png", "editor-390.png"]
    if MARKET_DAY:
        names = ["market-day.png", "salt-counter-1120.png", "salt-quote-390.png", "editor-390.png", "board-desktop.png"]
    if BUYERS_QUAY:
        exports["baseline.json"] = (ART / "baseline.json").read_bytes()
        names = ["buyers-quay.png", "commerce-marks.png", "quay-bid-1120.png", "quay-return-1120.png", "paid-slip-390.png", "editor-390.png", "board-desktop.png"]
    if HEARTHS:
        names = ["hearths-and-lanes.png", "housing-marks.png", "board-desktop.png", "editor-390.png",
                 "reedbank-floor-1120.png", "reedbank-loft-1120.png", "reedbank-loft-390.png","local-prototype-results.json"]
    evidence = {name: (PROOFS / name).read_bytes() for name in names}
    if BUYERS_QUAY:
        evidence["baseline.json"] = exports["baseline.json"]
    dest.mkdir(parents=True, exist_ok=False)
    archive(dest / "editable-source.zip", source)
    archive(dest / "game-ready.zip", exports)
    if HEARTHS or BUYERS_QUAY or MARKET_DAY or SOUNDINGS or ROADSTEAD or FARMSTEAD or HUSBANDRY:
        with TemporaryDirectory(prefix=PACK + "-restore-", dir=dest.parent) as temporary:
            restored = Path(temporary)
            with ZipFile(dest / "editable-source.zip") as editable:
                editable.extractall(restored)
            subprocess.run(["node", "art/" + PACK + "/models.mjs"], cwd=restored, check=True)
            with ZipFile(dest / "game-ready.zip") as shipped:
                rebuilt = restored / "art" / PACK
                if (rebuilt / "manifest.json").read_bytes() != shipped.read("manifest.json"):
                    raise ValueError("The restored manifest differs from the export")
                for model in MODELS:
                    for field in ("file", "iconFile"):
                        rel = model[field]
                        if (rebuilt / rel).read_bytes() != shipped.read(rel):
                            raise ValueError("Offline restore mismatch: " + rel)
    for name, data in evidence.items():
        (dest / name).write_bytes(data)
    (dest / "manifest.json").write_bytes(MANIFEST.read_bytes())
    record = {p.name: {"bytes": p.stat().st_size, "sha256": digest(p.read_bytes())} for p in sorted(dest.iterdir())}
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    (dest / "CHECKPOINT.json").write_text(json.dumps({"revision": head, "files": record}, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(record, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[-1]).resolve())
