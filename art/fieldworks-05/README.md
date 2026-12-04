# Fieldworks 05 · Pilotage and Boatyard

Fieldworks 05 contains 22 model/icon pairs, including eleven vessels. Across the Naval library, 14 hulls and twelve harbor functions count toward the 96-pair fleet plan. Fourteen earlier or supplementary shore/crew records remain available beyond that quota. The harbor group follows an approach from the water to the boatyard: a tapered sector light, a caged channel buoy, a long rowing gig and the equipment ashore. The chart house and compass binnacle belong to navigation. The capstan, timber steam chest, rib mould, pitch kettle, bow fender, rescue station and boatswain’s chair give the boatyard separate working silhouettes.

The ship expansion includes a medallion-sided escort, a pennant scout trimaran and a raised-gallery flagship. Their fictional fleet roles are expressed in the hulls, deck profiles and banners. Fishing craft include a lift-net catamaran, pot-hauler and offshore line fisher. The awning ferry, bulk coaster and sailing dispatch canoe serve different transport briefs; the sidewheel tug complements the rowing pilot gig.

## Inspect the collection

Visit Galehaven, tile 8, from the ordinary strategic chart and return to 3D. Its existing approach beacon now uses the gallery model’s 292-triangle tower, amber lantern and dark shutters. The light is a stationary navigation landmark. Its paint and shutters carry no forecast or permission signal. The developer Harbour Register also supports a search for **pilotage**. The fleet filter distinguishes combat, fishing, transport, utility and harbor records. All 22 records open protected GLB downloads and board placement previews. Ships float in a private display berth off Galehaven where the viewer can compare a hull and rig against the shoreline; structures and custom uploads retain the land preview. Only the sector light is placed in the ordinary game. All 22 marks are available for item drafts under their stable IDs.

All 22 exports use one mesh, Y-up axes and a ground origin. Together they contain 21,140 triangles and occupy 1,252,608 bytes of GLB data. Each matching 24-unit SVG was drawn separately for small inventory sizes. A browser test rendered all 22 at both 24 and 32 CSS pixels. Exact image hashes differ at each size; unaided human recognition and physical phone input remain untested.

## Sources and restore

Geometry, icon paths and paint are original Crownreach work. All rights reserved by the project owner. The source archive contains `art/fieldworks-05/models.mjs`, `world/pilotage-marks.js`, `world/pilotage-light.js`, the shared `art/fieldworks-01/workshop.mjs`, the ship and mark families in `art/fieldworks-05/fleet-{trade,watch}.mjs` and `world/fleet-{trade,watch}-marks.js`, and a dependency declaration for Three.js 0.180.0 (MIT). From the restored archive root, install that dependency and run `node art/fieldworks-05/models.mjs`. The output is 22 GLBs, 22 SVGs and a manifest with names, stable IDs, roles, footprints, bounds and digests. The separate game-ready archive opens offline in a browser at `index.html`. A GLB viewer is required for freely rotating an exported model.

## Reproduce the evidence

Build the standard game with `node scripts/build-site-world.mjs`. Run `node tests/pilotage-browser.mjs` for the catalog and player board, and `node art/fieldworks-02/proof.mjs --pilotage` for the rendered contact sheet. The 1180 px keyboard and 390 px touch checks used local synthetic Google subjects. The desktop pass opened a specimen from each of the five fleet filters in the actual 3D scene. The separate public gameplay capture shows the actual Galehaven location. To create a new backup after committing, run `python art/fieldworks-03/backup.py --pilotage DESTINATION` with a new empty destination name.

## Asset distribution

The standard build retains the existing embedded-media delivery and Google developer gate. The object-storage experiment is an independent local build under `tests`. See `art/fieldworks-05/RELEASE.md` in the game source for the measured size, the verification sequence and the remaining hosted gate.
