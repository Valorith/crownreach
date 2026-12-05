# Guild Workshops

Crafting and Industry now has 50 original models and 50 matching marks. The Harbour Register's Crafting and Industry filter shows the whole shelf. Try the Ochre potter on a kickwheel, then inspect the empty space between the arms of the Rainward parasol. Both can be opened on a developer parcel at the game's normal scale. To browse offline, open `workshop-gallery.html` in the private art backup. The exports ZIP also includes an index with links to the individual GLBs and SVGs.

## The 28 new pieces

| Region | Seven new models |
| --- | --- |
| Tern March | Shell-button pump drill, working cork-float netter, hinged pewter spoon mould, wheelwright's dishing bed, hide-scraping beam, hatter's brim block, organ-pipe voicing chest |
| Rainward Weald | Lacquer curing cupboard, partly skinned parasol, seated calabash engraver, cocoon basin and reel, glass bead-winder's hearth, shadow-puppet piercing board, incense cone mould press |
| White Reach | Treadle spinning wheel, mitten blocking tree, pelt stretching frame, bellows mender, clog carver's bench, antler-comb rasping clamp, frame-drum lacing cradle |
| Ochre March | Kickwheel potter, mosaic setter's tray, bookbinder's sewing frame, waterskin seam worker, terracotta pipe mould, upright carpet knotting frame, astrolabe engraver's yoke |

The additions include 22 props, five working figures and one structure. They add 17,372 triangles across 28 separately selectable, grounded models. Each model uses one draw when shown. The final shelf has 14 Tern March pieces and 12 from each of the other three regions. Every model has a stable ID, primary category, icon, editable source and export digests. The public flaking horse and the 49 editor specimens are distinguished in the manifest.

## In the game

At Alder Rope Stage, a hanging coil means repair rope has reached the public rack. In the local Tide 7 comparison, the captain who kept the hawser at the loom left both bays empty. The captain who shipped it earned two credits and filled one bay. An independent captain later paid three stores to rig the lift. Settlement consumed the coil and recorded two loads and a Tide 16 reopening. The before and after screenshots share the same public viewpoint and tide. The narrow capture comes from 390 by 844 Chromium touch emulation.

The local browser checks cover the register at desktop and 390 px, keyboard selection, touch picking, all 50 icon silhouettes at 24 and 32 px, public stock after restart and a legacy three-region save. The ordinary browser fetches zero original catalog GLBs at startup. The synthetic developer received every private catalog file byte-for-byte. The ordinary account was denied the same 768 URLs. The v14 control reopened a pinned save in this release and again in v14 with the same world bytes and private order. Hosted Google consent and physical device recognition have separate verification requirements.

## Package budget

| Exact local build | Raw Worker bytes | 13-file tar.gz bytes |
| --- | ---: | ---: |
| Fieldworks 17 | 5,361,145 | 2,759,600 |
| Same 50-piece shelf, earlier model packing | 5,581,364 | 2,894,342 |
| Fieldworks 18 | 5,697,118 | 2,706,943 |

The build keeps each GLB's original glTF JSON text beside its independently gzipped binary chunk. The outer archive can compress recurring JSON across models. The authenticated private reader rebuilds one requested file and verifies its original SHA-256 before returning it. The old packing formats remain readable. The same-art comparison saved 187,399 compressed bytes and added 115,754 raw Worker bytes. Gzipping the catalog list separately increased the Fieldworks 17 archive by 386 bytes in a control and was left out.

All 384 GLBs, 370 SVGs and 14 earlier PNG thumbnails matched original bytes through the compiled Worker. The historical project envelope is 2,760,228 bytes, leaving 53,285 bytes for this artifact. This is a local comparison with a previously accepted package. Sites has not evaluated this build. No service configuration or database migration was introduced.

Normalized archive SHA-256: `48a6e0a4133781fa2aefad7d917f9d3472e981fa3f9a969f504397f6e51270ab`.
Raw Worker SHA-256: `8a41105a5abbcfc0221f0c509ee34f3787e841501e5258811fb75cf34fd9d66f`.

## Reproduction

Run from the source checkout with the locked project dependencies and local Chrome. The art backup includes the licensed geometry dependency subset for rebuilding the 50 exports offline. The integrated game archive stays in the project's local outputs. The Drive staging folder contains art, captures and checksum manifests.

```powershell
node art/fieldworks-18/models.mjs
node scripts/build-site-world.mjs
node tests/compact-catalog.mjs
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
node tests/harbour-release.mjs
node tests/pilotage-browser.mjs --guilds
node tests/buyers-quay-trade.mjs --workshop --guilds
node art/fieldworks-02/proof.mjs --guilds
python tests/fieldworks-package-size.py --base 5231fd9 --gate-v12 --write-archive outputs/fieldworks-18/fieldworks-18.tgz
python tests/fieldworks-package-size.py --base f090712 --rejoin-v14 --gate-v12
```
