# Fieldworks 06 · Open Water Fleet

Twenty-four original vessels bring the Naval target ledger to 50 of 96. Each ship has a stable ID and its own GLB, engraved SVG and entry in the Harbour Register. The full shelf now holds 96 model/icon pairs across the collections. The wider icon picker includes 158 marks. The fleet breakdown is in `art/COVERAGE.md`.

## See the fleet

Extract the game-ready ZIP and open `index.html` in a browser. The searchable gallery includes a rendered portrait of each hull, its matching icon at inventory sizes, its subfleet, regional setting and links to the full GLB and SVG. It works offline. The separate `open-water.png` sheet shows the entire fleet from the same viewing angle.

In the developer Harbour Register, search for **openwater** or use a Naval fleet filter. Open a ship on the board to inspect it afloat at Galehaven. Selecting its mark in the item form previews a draft choice. Activation continues to use the existing edition rules.

The eight fictional fleet ships vary by hull and deck silhouette, from the domed Astrolabe command barge to the fan-sailed coastguard. Their lanterns, drums and insignia have display roles. The eight fishing boats include a scoop-wheel boat, squid lantern boat, reef diver's float and a herring drifter. The eight transports include a horse-deck flat, timber crib, ice schooner and screened ceremonial river bier. A basket boat was dropped during review because it overlapped the older reed coracle.

## Freight in play

At Rose Steps, select **Well & barge**, read the arrival and bid, then confirm. Once the existing salt shipment reaches the water leg, the carrier can see and select its sling lighter at Sirocco Slip. Sacks occupy the forward hold while laden. The sold state uses an empty deck. The cargo and receipt remain visible according to the existing captain access rules. This is the collection's ordinary gameplay hull. The other 23 ships are developer board specimens with selectable marks.

## Original sources and restore

Geometry and marks are original Crownreach work. All rights reserved by the project owner. The reproduction dependency is Three.js 0.180.0 (MIT), including RoundedBoxGeometry. The editable archive contains `art/fieldworks-01/workshop.mjs`, the four authoring modules under `art/fieldworks-06/`, the three `world/openwater-*-marks.js` modules and `world/openwater-freight.js`. With the declared dependency installed in the extracted folder, run `node art/fieldworks-06/models.mjs`. The output includes all 24 GLBs and SVGs and their SHA-256 manifest. Each model uses one indexed mesh, one matte vertex-painted material and a grounded Y-up origin.

## Rehearse locally

Build the normal release with `node scripts/build-site-world.mjs`. Run `node tests/naval-coverage.mjs`, `node tests/pilotage-browser.mjs --openwater`, and `node tests/openwater-freight-browser.mjs`. Generate the renders with `node art/fieldworks-02/proof.mjs --openwater`. After committing, `python art/fieldworks-03/backup.py --openwater DESTINATION` stages the verified exports, editable sources, captures and checksums in a new folder. The gallery uses portraits from the actual GLBs rendered in the proof, held outside the game build.
