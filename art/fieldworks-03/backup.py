"""Build the two portable art archives from their explicit source lists."""
import gzip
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
EXPEDITIONS = "--expeditions" in sys.argv[1:]
RELIEFS = "--reliefs" in sys.argv[1:]
LANDFORMS = RELIEFS or "--landforms" in sys.argv[1:]
FRONTIERS = EXPEDITIONS or "--frontiers" in sys.argv[1:]
HEADWORKS = "--headworks" in sys.argv[1:]
WATERWORKS = HEADWORKS or "--waterworks" in sys.argv[1:]
WAYBILLS = "--waybills" in sys.argv[1:]
TRANSPORT = WAYBILLS or "--road-train" in sys.argv[1:]
HEADWATERS = "--headwaters" in sys.argv[1:]
EXTRACTION = HEADWATERS or "--extraction" in sys.argv[1:]
GUILDS = "--guilds" in sys.argv[1:]
WORKSHOPS = GUILDS or "--workshops" in sys.argv[1:]
ASSEMBLY = "--assembly" in sys.argv[1:]
COMMONS = "--commons" in sys.argv[1:]
CIVIC = ASSEMBLY or COMMONS
QUARTERS = "--quarters" in sys.argv[1:]
HEARTHS = "--hearths" in sys.argv[1:]
BUYERS_QUAY = "--buyers-quay" in sys.argv[1:]
MARKET_DAY = "--market-day" in sys.argv[1:]
HUSBANDRY = "--husbandry" in sys.argv[1:]
FARMSTEAD = "--farmstead" in sys.argv[1:]
SOUNDINGS = "--soundings" in sys.argv[1:]
ROADSTEAD = "--roadstead" in sys.argv[1:]
OPENWATER = LANDFORMS or FRONTIERS or WATERWORKS or TRANSPORT or EXTRACTION or WORKSHOPS or CIVIC or QUARTERS or HEARTHS or BUYERS_QUAY or MARKET_DAY or HUSBANDRY or FARMSTEAD or SOUNDINGS or ROADSTEAD or "--openwater" in sys.argv[1:]
PACK = "fieldworks-28" if RELIEFS else "fieldworks-27" if LANDFORMS else "fieldworks-26" if EXPEDITIONS else "fieldworks-25" if FRONTIERS else "fieldworks-24" if HEADWORKS else "fieldworks-23" if WATERWORKS else "fieldworks-22" if WAYBILLS else "fieldworks-21" if TRANSPORT else "fieldworks-20" if HEADWATERS else "fieldworks-19" if EXTRACTION else "fieldworks-18" if GUILDS else "fieldworks-17" if WORKSHOPS else "fieldworks-16" if ASSEMBLY else "fieldworks-15" if COMMONS else "fieldworks-14" if QUARTERS else "fieldworks-13" if HEARTHS else "fieldworks-12" if BUYERS_QUAY else "fieldworks-11" if MARKET_DAY else "fieldworks-10" if HUSBANDRY else "fieldworks-09" if FARMSTEAD else "fieldworks-08" if SOUNDINGS else "fieldworks-07" if ROADSTEAD else "fieldworks-06" if OPENWATER else "fieldworks-05" if PILOTAGE else "fieldworks-04" if LANDING else "fieldworks-03"
ART = ROOT / "art" / PACK
MANIFEST = ART / "manifest.json"
PROOFS = ROOT / "outputs" / PACK
packs = ("fieldworks-19", PACK) if HEADWATERS else ("fieldworks-17", PACK) if GUILDS else (PACK,)
collections = {key: json.loads((ROOT / "art" / key / "manifest.json").read_bytes()) for key in packs}
models_by_pack = {key: data["models"] for key, data in collections.items()}
MODELS = [row for rows in models_by_pack.values() for row in rows]
model_folder = {row["id"]: ROOT / "art" / key for key, rows in models_by_pack.items() for row in rows}
assert len(model_folder) == len(MODELS)
if WAYBILLS:
    if (packs != ("fieldworks-22",) or len(MODELS) != 26
            or any(row["primaryPack"] != "overland-logistics" for row in MODELS)
            or any(len({row[field] for row in MODELS}) != 26
                   for field in ("id", "file", "iconFile", "sha256", "iconSha256"))):
        raise ValueError("Waybills needs precisely 26 distinct model/icon pairs from Fieldworks 22")

def export_index():
    if not (GUILDS or HEADWATERS):
        return MANIFEST.read_bytes()
    shelf = {"collection": "mining-quarrying-forestry" if HEADWATERS else "crafting-industry", "provenance": collections[PACK]["provenance"],
             "collections": list(packs),
             "models": [{**row, "collection": key} for key, rows in models_by_pack.items() for row in rows]}
    return (json.dumps(shelf, indent=2, ensure_ascii=False) + "\n").encode("utf8")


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
        metadata = ""
        if WAYBILLS:
            terms = " ".join([item["kind"], item["playerUse"], *item["tags"]])
            metadata = f'<small>{escape(item["id"])}</small><span hidden> {escape(terms)}</span>'
        rows.append(f'<article><h2>{name}</h2><p>{pack} Ã‚Â· {region}</p>'
                    f'{metadata}{portrait}<div>'
                    f'<img src="{icon}" width="24" alt=""><img src="{icon}" width="32" alt="">'
                    f'</div><a href="{escape(item["file"])}">Open GLB</a> Ã‚Â· '
                    f'<a href="{icon}">Open icon</a></article>')
    return ("""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Working Waterfront Ã‚Â· Crownreach</title><style>
body{margin:2em auto;padding:0 1em;max-width:65em;background:#faf6ea;color:#38382e;font:1em system-ui}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(12em,1fr));gap:1em}
article{border-top:2px solid #8d806a;padding:.4em}h2{font-size:1.1em}input{margin:0 0 1em;padding:.5em}a{color:#255c57}
</style><h1>Working Waterfront</h1><label>Find a name, pack or region <input type="search" id="filter"></label><main>"""
            + "".join(rows) + """</main><script>document.getElementById('filter').oninput=e=>{
for(const item of document.querySelectorAll('article'))item.hidden=!item.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())}</script></html>""").encode()


def shelf_gallery(folders, title, count, combined_portraits=None, primary_pack=None):
    """Portable viewing copy with embedded specimen portraits and original marks."""
    rows = []
    seen = set()
    for folder in folders:
        root = ROOT / "art" / folder
        portraits = combined_portraits if combined_portraits is not None else json.loads(
            (ROOT / "outputs" / folder / "gallery-previews.json").read_bytes())
        for item in json.loads((root / "manifest.json").read_bytes())["models"]:
            if primary_pack and item.get("primaryPack") != primary_pack:
                continue
            assert item["id"] not in seen
            seen.add(item["id"])
            image = portraits[item["id"]]
            assert image.startswith("data:image/webp;base64,")
            name = escape(item["name"])
            region = escape(item["region"])
            icon = (root / item["iconFile"]).read_text(encoding="utf8").strip()
            rows.append((region, name, f'<article><img src="{image}" alt="{name} miniature"><h2>{icon}{name}</h2>'
                         f'<p>{region}</p><small>{escape(item["id"])}</small></article>'))
    assert len(rows) == count
    if combined_portraits is not None:
        assert set(combined_portraits) == seen
    page = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownreach | Towns and Housing</title><style>body{margin:auto;padding:1.5rem;max-width:65rem;background:#f4f0e4;color:#29423c;font:1rem system-ui}
h1,h2{font-family:Georgia,serif}h1{font-weight:500;margin:.25rem 0 1rem}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(12.2rem,100%),1fr));gap:1rem}
article{padding:.5rem 0 1rem;border-bottom:1px solid #c8bfa7}article img{display:block;width:100%;height:8rem;object-fit:contain}
h2{font-size:1.1rem;display:flex;align-items:center;gap:.35rem;margin:.25rem 0}svg{flex:none;width:24px;height:24px}p{margin:.2rem 0}small{color:#52655f}
label{display:block;margin-bottom:1rem}input{font:inherit;padding:.55rem;width:min(100%,20rem);border:1px solid #827c65}output{font-size:.9rem}</style>
<h1>Towns and Housing</h1><label>Find a home or region <input type="search" id="search"></label><output aria-live="polite">50 models</output><main>"""
    page += "".join(row[2] for row in sorted(rows)) + """</main><script>
const cards=[...document.querySelectorAll('article')], search=document.querySelector('input'), result=document.querySelector('output');
search.addEventListener('input',()=>{const q=search.value.toLowerCase().trim();let count=0;
for(const card of cards){card.hidden=!card.textContent.toLowerCase().includes(q);if(!card.hidden)count++}result.textContent=count+' models'});</script></html>"""
    return page.replace("Towns and Housing", title).replace("Find a home or region","Find a model or region").replace("50 models",f"{count} models").encode("utf8")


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
    if QUARTERS:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/cooper-lodging.js",
                   "world/upland-lane-marks.js", "world/waterside-lane-marks.js"]
        sources += ["art/fieldworks-14/" + name for name in ["README.md", "DELIVERY.md", "models.mjs", "upland.mjs", "waterside.mjs", "cooper.mjs"]]
    if COMMONS:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/towpath-bell.js",
                   "world/upland-civic-marks.js", "world/waterside-civic-marks.js"]
        sources += ["art/fieldworks-15/" + name for name in ["README.md", "DELIVERY.md", "models.mjs", "upland.mjs", "waterside.mjs", "bell.mjs"]]
    if ASSEMBLY:
        sources = ["art/fieldworks-01/workshop.mjs", "art/COVERAGE.md", "world/articles-pennant.js",
                   "world/upland-assembly-marks.js", "world/waterside-assembly-marks.js", "world/service-assembly-marks.js"]
        sources += ["art/fieldworks-16/" + name for name in
                    ["README.md", "models.mjs", "upland.mjs", "waterside.mjs", "service.mjs", "pennant.mjs"]]
    if LANDFORMS or FRONTIERS or WATERWORKS or TRANSPORT or WORKSHOPS or EXTRACTION:
        sources = ["art/fieldworks-01/workshop.mjs"]
        if not WAYBILLS:
            sources.append("art/COVERAGE.md")
        for key, data in collections.items():
            if "boardSource" in data:
                board_source = Path(data["boardSource"])
                if board_source.parent != Path("world") or board_source.suffix != ".js":
                    raise ValueError("Expected a registered board module under world/")
                sources.append(board_source.as_posix())
            sources += ["art/"+key+"/README.md", data["source"], *data["modelSources"], *data["iconSources"]]
    if LANDFORMS or FRONTIERS or WATERWORKS or TRANSPORT or EXTRACTION or WORKSHOPS or CIVIC or QUARTERS or HEARTHS or BUYERS_QUAY or MARKET_DAY or ROADSTEAD or SOUNDINGS or FARMSTEAD or HUSBANDRY:
        # Enough of the licensed dependency to rebuild offline, without bundling a dependency cache.
        sources += ["node_modules/three/" + name for name in
                    ["LICENSE", "package.json", "build/three.module.js", "build/three.core.js",
                     "examples/jsm/geometries/RoundedBoxGeometry.js"]]
    source = {s: (ROOT / s).read_bytes() for s in sources}
    source["package.json"] = b'{"private":true,"type":"module","dependencies":{"three":"0.180.0"}}\n'
    if WAYBILLS:
        source["RESTORE.md"] = (
            "# Waybills editable art\n\n"
            "Extract this entire ZIP. From its root, run `node art/fieldworks-22/models.mjs` "
            "with Node.js 24. The included Three.js files support an offline rebuild. "
            "Find all 26 GLBs, 26 SVGs and their SHA-256 manifest under "
            "`art/fieldworks-22/`. The manifest in the companion game-ready ZIP "
            "is the reference for checking the regenerated files.\n"
        ).encode()
    title = b"Terrain and Landmarks" if LANDFORMS else b"Frontiers" if FRONTIERS else b"Headworks" if HEADWORKS else b"Watercourses" if WATERWORKS else b"Waybills" if WAYBILLS else b"Road and Relay" if TRANSPORT else b"Headwaters and Highcuts" if HEADWATERS else b"Cut and Coppice" if EXTRACTION else b"Crafting and Industry" if WORKSHOPS else b"The Civic Assembly" if ASSEMBLY else b"The Civic Commons" if COMMONS else b"Courts and Quarters" if QUARTERS else b"Hearths and Lanes" if HEARTHS else b"Buyers' Quay" if BUYERS_QUAY else b"Market Day" if MARKET_DAY else b"Pasture and Mill" if HUSBANDRY else b"Field and Fold" if FARMSTEAD else b"Soundings Fleet" if SOUNDINGS else b"Roadstead Flotilla" if ROADSTEAD else b"Open Water Fleet" if OPENWATER else b"Pilotage and Boatyard" if PILOTAGE else b"Freight Landing" if LANDING else b"Working Waterfront"
    exports = {"index.html": gallery().replace(b"Working Waterfront", title).replace(b"name, pack or region", b"name, fleet or region" if (PILOTAGE or OPENWATER) and not (LANDFORMS or FRONTIERS or WATERWORKS or TRANSPORT or EXTRACTION or WORKSHOPS or CIVIC or QUARTERS or HEARTHS or BUYERS_QUAY or MARKET_DAY or FARMSTEAD or HUSBANDRY) else b"name, pack or region"), "manifest.json": export_index(), "README.md": (ART / "README.md").read_bytes()}
    if WAYBILLS:
        exports["index.html"] = (exports["index.html"].replace(b"name, pack or region", b"name, ID, region or use")
                                  .replace("Ã‚Â·".encode(), b"&middot;"))
    if GUILDS or HEADWATERS:
        for key in packs:
            exports["collections/"+key+".json"] = (ROOT / "art" / key / "manifest.json").read_bytes()
    for item in MODELS:
        for path, sha in [("file", "sha256"), ("iconFile", "iconSha256")]:
            name = item[path]
            data = (model_folder[item["id"]] / name).read_bytes()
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
    if QUARTERS:
        names = ["courts-and-quarters.png", "housing-marks.png", "board-desktop.png", "editor-390.png",
                 "reedbank-cooper-before-1120.png", "reedbank-cooper-after-1120.png", "reedbank-cooper-after-390.png",
                 "reedbank-floor-1120.png", "reedbank-loft-1120.png", "reedbank-loft-390.png",
                 "local-prototype-results.json"]
    if COMMONS:
        names = ["civic-commons.png", "civic-marks.png", "board-desktop.png", "editor-390.png",
                 "bell-quiet-1120.png", "bell-raised-1120.png", "bell-raised-390.png", "local-prototype-results.json"]
    if ASSEMBLY:
        assert len(MODELS) == 30
        names = ["civic-assembly.png", "civic-marks.png", "board-desktop.png", "editor-390.png",
                 "articles-unsigned-1120.png", "articles-ratified-1120.png", "articles-ratified-390.png",
                 "package-results.json"]
    if WORKSHOPS:
        assert len(MODELS) == (50 if GUILDS else 22)
        names = ["guild-workshops.png" if GUILDS else "workshops.png", "workshop-marks.png", "editor-390.png", "board-desktop.png",
                 "workshop-before-1120.png", "workshop-after-1120.png", "workshop-after-390.png",
                 "package-results.json"]
    if EXTRACTION:
        names = ["cut-and-coppice.png", "extraction-marks.png", "editor-390.png", "board-desktop.png",
                 "fennec-held-1120.png", "fennec-loaded-1120.png", "fennec-loaded-390.png", "package-results.json"]
    if HEADWATERS:
        names = ["headwaters-and-highcuts.png","extraction-marks.png","editor-390.png","board-desktop.png",
                 "plait-held-1120.png","plait-worked-1120.png","plait-worked-390.png","package-results.json","page-profile.json"]
    if TRANSPORT:
        names = ["waybills.png" if WAYBILLS else "road-train.png", "logistics-marks.png", "editor-390.png", "board-desktop.png",
                 "pans-close-1120.png", "cutter-close-1120.png", "pans-district-1120.png", "pans-overview-1120.png",
                 "pans-close-390.png", "received-close-390.png", "package-results.json"]
        if WAYBILLS:
            names += ["editor-desktop.png", "board-390.png"]
    if WATERWORKS:
        names = ["watercourses.png", "waterworks-marks.png", "editor-390.png", "board-desktop.png",
                 "reserve-1120.png", "drawn-1120.png", "reserve-390.png", "drawn-390.png", "package-results.json"]
    if HEADWORKS:
        names[0] = "headworks.png"
        names += ["clearance.json", "district-390.png", "district-1120.png", "pans-close-390.png",
                  "pans-close-1120.png", "editor-desktop.png"]
    if FRONTIERS:
        names = ["frontiers.png", "frontier-marks.png", "editor-390.png", "editor-desktop.png",
                 "board-desktop.png", "board-390.png", "survey-views.json"]
        names += [f"{state}-{zoom}-{width}.png" for state in ("open", "held")
                  for zoom in (("close", "middle", "wide") if EXPEDITIONS else ("close", "wide")) for width in (1120, 390)]
    if EXPEDITIONS:
        names.append("diopter-comparison.png")
    if LANDFORMS:
        names = ["landforms.png", "landform-marks.png", "editor-390.png", "editor-desktop.png", "pass-comparison.png",
                 "before-terrain.json", "after-terrain.json"]
        names += [f"after-{scale}-{width}.png" for scale in ("close","district","overview") for width in (1120,390)]
    if RELIEFS:
        names = ["terrain-shelf.png","landform-marks.png","editor-390.png","editor-desktop.png","inspector-comparison.png",
                 "after-terrain.json","inspector-before-terrain.json"]
        names += [f"after-{scale}-{width}.png" for scale in ("close","district","overview") for width in (1120,390)]
    evidence = {name: (PROOFS / name).read_bytes() for name in names}
    if GUILDS or EXTRACTION:
        # The private art backup needs artifact identity, not the machine's local output path.
        report = json.loads(evidence["package-results.json"])
        artifact = report["verified_local_archive"]
        payload = {"worker": report["candidate"]["worker"], "worker_sha256": report["candidate"]["worker_sha256"],
                   "archive_bytes": artifact["bytes"], "archive_sha256": artifact["sha256"],
                   "members": artifact["members"]}
        evidence["package-results.json"] = (json.dumps({"candidate": payload}, indent=2) + "\n").encode()
    if LANDFORMS:
        evidence["landforms-gallery.html"] = shelf_gallery(("fieldworks-27",PACK) if RELIEFS else (PACK,), "Terrain and Landmarks", 50 if RELIEFS else len(MODELS), json.loads((PROOFS / "gallery-previews.json").read_bytes()) if RELIEFS else None)
    if FRONTIERS:
        evidence["frontiers-gallery.html"] = shelf_gallery(("fieldworks-25",PACK) if EXPEDITIONS else (PACK,), "Exploration, Diplomacy and Frontiers", 50 if EXPEDITIONS else len(MODELS), json.loads((PROOFS / "gallery-previews.json").read_bytes()) if EXPEDITIONS else None)
    if LANDFORMS or FRONTIERS:
        evidence["README.md"] = (ART / "README.md").read_bytes()
        report = json.loads((PROOFS / "package-results.json").read_bytes())
        archive_report = report["local_comparison_archive"]
        assert digest((ROOT / "dist/server/index.js").read_bytes()) == report["candidate"]["worker_sha256"]
        metadata = dict(worker=report["candidate"]["worker"], worker_sha256=report["candidate"]["worker_sha256"],
                        archive_bytes=archive_report["bytes"], archive_sha256=archive_report["sha256"],
                        files=archive_report["members"])
        if EXPEDITIONS or LANDFORMS:
            native = report["native_local_archive"]
            metadata["native"] = {k:native[k] for k in ("bytes","sha256","files")}
        evidence["package-results.json"] = (json.dumps(metadata, indent=2) + "\n").encode()
    if BUYERS_QUAY:
        evidence["baseline.json"] = exports["baseline.json"]
    if QUARTERS:
        evidence["housing-gallery.html"] = shelf_gallery(("fieldworks-13", "fieldworks-14"), "Towns and Housing", 50)
    if COMMONS:
        evidence["civic-gallery.html"] = shelf_gallery((PACK,), "The Civic Commons", 20)
    if COMMONS or QUARTERS:
        evidence["DELIVERY.md"] = (ART / "DELIVERY.md").read_bytes()
    if ASSEMBLY:
        portraits = json.loads((PROOFS / "gallery-previews.json").read_bytes())
        evidence["civic-gallery.html"] = shelf_gallery(("fieldworks-15", PACK), "Civic Services and Governance", 50, portraits)
        evidence["README.md"] = (ART / "README.md").read_bytes()
    if EXTRACTION:
        evidence["extraction-gallery.html"] = shelf_gallery(packs, "Mining, Quarrying and Forestry", len(MODELS), json.loads((PROOFS / "gallery-previews.json").read_bytes()))
        evidence["README.md"] = (ART / "README.md").read_bytes()
    if TRANSPORT:
        title = "Waybills" if WAYBILLS else "Road and Relay"
        evidence["logistics-gallery.html"] = shelf_gallery(packs, title, len(MODELS),
            json.loads((PROOFS / "gallery-previews.json").read_bytes()))
        evidence["README.md"] = (ART / "README.md").read_bytes()
    if WATERWORKS:
        if HEADWORKS:
            portraits = json.loads((PROOFS / "gallery-previews.json").read_bytes())
            evidence["waterworks-gallery.html"] = shelf_gallery(("fieldworks-04", "fieldworks-23", PACK),
                "Civil Engineering and Waterworks", 50, portraits, "civil-waterworks")
        else:
            evidence["watercourses-gallery.html"] = shelf_gallery(packs, "Watercourses", 20)
        evidence["tamarisk-comparison.html"] = (ROOT / "art/fieldworks-23/tamarisk-comparison.html").read_bytes()
        evidence["README.md"] = (ART / "README.md").read_bytes()
    if WORKSHOPS:
        portraits = json.loads((PROOFS / "gallery-previews.json").read_bytes())
        evidence["workshop-gallery.html"] = shelf_gallery(packs, "Crafting and Industry", len(MODELS), portraits)
        evidence["README.md"] = (ART / "README.md").read_bytes()
    if EXTRACTION or WORKSHOPS or CIVIC or QUARTERS:
        report = json.loads(evidence["package-results.json" if EXTRACTION or WORKSHOPS or ASSEMBLY else "local-prototype-results.json"])
        worker = (ROOT / "dist/server/index.js").read_bytes()
        assert digest(worker) == report["candidate"]["worker_sha256"]
        if not (WORKSHOPS or EXTRACTION):
            evidence["local-qa-worker.mjs.gz"] = gzip.compress(worker, compresslevel=6, mtime=0)
            assert gzip.decompress(evidence["local-qa-worker.mjs.gz"]) == worker
    dest.mkdir(parents=True, exist_ok=False)
    archive(dest / "editable-source.zip", source)
    archive(dest / "game-ready.zip", exports)
    if LANDFORMS or FRONTIERS or WATERWORKS or TRANSPORT or EXTRACTION or WORKSHOPS or CIVIC or QUARTERS or HEARTHS or BUYERS_QUAY or MARKET_DAY or SOUNDINGS or ROADSTEAD or FARMSTEAD or HUSBANDRY:
        with TemporaryDirectory(prefix=PACK + "-restore-", dir=dest.parent) as temporary:
            restored = Path(temporary)
            with ZipFile(dest / "editable-source.zip") as editable:
                editable.extractall(restored)
            with ZipFile(dest / "game-ready.zip") as shipped:
                for key in packs:
                    subprocess.run(["node", "art/" + key + "/models.mjs"], cwd=restored, check=True)
                    rebuilt = restored / "art" / key
                    index = "collections/"+key+".json" if GUILDS or HEADWATERS else "manifest.json"
                    if (rebuilt / "manifest.json").read_bytes() != shipped.read(index):
                        raise ValueError("Restored manifest differs from export: " + key)
                    for model in models_by_pack[key]:
                        for field in ("file", "iconFile"):
                            rel = model[field]
                            if (rebuilt / rel).read_bytes() != shipped.read(rel):
                                raise ValueError("Offline restore mismatch: " + rel)
    for name, data in evidence.items():
        (dest / name).write_bytes(data)
    (dest / "manifest.json").write_bytes(export_index())
    record = {p.name: {"bytes": p.stat().st_size, "sha256": digest(p.read_bytes())} for p in sorted(dest.iterdir())}
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    (dest / "CHECKPOINT.json").write_text(json.dumps({"revision": head, "files": record}, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(record, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[-1]).resolve())
