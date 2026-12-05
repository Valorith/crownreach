# Soundings Fleet · Crownreach Fieldworks 08

This edition supplies 26 original waterborne model/icon pairs. Ten fictional fleet vessels, six fishing or wetland harvest boats and ten passenger or freight craft complete the Naval brief. The whole shelf now has 26 fictional fleet hulls, 20 fishing boats, 26 transports, 12 support vessels and 12 credited harbor functions. Fourteen earlier searchable harbor entries carry no quota credit.

## See the fleet

Open the extracted game-ready archive's `index.html` in any browser. The gallery contains rendered portraits, 24/32 px SVG marks and links to individual GLBs. In the authorized Harbour Register, choose the fictional fleet filter and search for “ship of the line”, “frigate” or “sloop”. Open **View on board** to compare each at Galehaven. These models are unarmed display specimens. All marks can be selected for item artwork. Existing item definitions and held cargo retain their previous identities.

The **Three Crowns** has a three-tier rig, stepped stern, raised foredeck and two decorative hull bands. The **Needle-bow** has a long entry with a separated forward and aft rig. The **Wren** is a shallow open boat under one spritsail. Their fore-to-aft bounds in model units are 2.030, 1.776 and 0.890. The staged `fleet-classes-board.png` uses equal 350×226 crops of actual editor board previews, scale 1, the same berth, view direction and camera span 6.45248. The contact sheet fits the individual portraits for detail. `fleet-marks-native.png` shows the class marks at their unscaled pixel sizes.

## Working specimen

The cord-cradle canoe carries a captain's Rainward hawser under the existing voyage rules. The two fixed rope saddles match the exported hull. Only a visible cargo adds coils. The paddler, paddle movement, occupied berth and itinerary still come from the prior renderer and game projection. Heather League uses its own existing boat. The remaining 25 hulls are available through authorized board preview and item-mark selection.

In a disposable packaged fixture a merchant filed the accepted quick-braid commission. The ordinary resolver and order validator replayed her dispatch on a detached copy. One coil reached Kingfisher Bend, then Marsh paid one credit and gained one net. In 1120 and 390 px reduced-motion browser views the seated hull/paddler/coil mesh at the bend had 452 triangles plus its separate paddle. The second captain saw no private boat and the delivered view cleared it. The sealed fixture and its deadline were unchanged by replay or inspection.

## Source and verification

All new designs, working geometry and marks were authored for Crownreach. All rights reserved by the project owner. The offline editable archive includes the specific Three.js modules needed for rebuilding and their MIT license. From its root run `node art/fieldworks-08/models.mjs`. Each GLB is one indexed, painted mesh with ground-level minimum Y, 156–1,628 triangles. All 26 geometries are distinct before paint. All 26 icons rasterized with distinct silhouette masks at 24 and 32 px; device and human recognition remain to test.

From the project checkout, rebuild and check with:

```text
node art/fieldworks-08/models.mjs
node scripts/build-site-world.mjs
node tests/naval-coverage.mjs
node tests/pilotage-browser.mjs --soundings
node tests/soundings-hawser-browser.mjs
node art/fieldworks-02/proof.mjs --soundings
python art/fieldworks-08/compare.py
python tests/fieldworks-package-size.py --base dfa9761
python art/fieldworks-03/backup.py --soundings <new-empty-destination>
```

The test found all 52 originals and icon derivatives available to a verified synthetic developer and denied to the ordinary captain. The packaged signed-out, two-session restore, 3D/chart return, register import/replace/retire, D1 and private-order checks used disposable identities. The 390 px scale test presented 24 cards with 10 initial thumbnails out of 80 synthetic stress entries. Cold ordinary 3D made zero catalog or binary-model requests.

## Release and scale

The embedded candidate is 5,129,981 bytes raw, up 319,543 from Fieldworks 07. The reproducible 13-file deployment envelope is 2,760,228 bytes, up 211,561. Worker SHA-256 is `c50c4215a52e56150a20606a03c39a7361066416e37b6265b1eab6f8a2539cba`. Meshes and the fourteen prior PNGs account for 1,975,384 compressed bytes. The local release candidate retains the existing binding and permission contract.

Before another large category ships, use an owner-designated isolated, already-provisioned non-production target to rehearse detached media if one becomes available. Use the private operator gate, stage two versions of an innocuous object by digest, verify type/length/hash and denied ordinary access, activate by revision, cold reopen both old and new pins and roll back. Check failure on missing or corrupt data, zero private requests in ordinary play and unchanged existing save bindings. See `tests/immutable-media/README.md` for the local prototype and its limits. Hosted staging, production deployment and physical-device rendering were outside this checkpoint.
