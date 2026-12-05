# Fieldworks 31 — Weather field kit

Twenty original equipment models open the Weather, Disasters and Recovery shelf. Each has its own editable mesh builder, hand-drawn SVG mark, stable ID and single-parcel footprint. Open the developer Harbour Register, choose **Weather, Disasters and Recovery**, then choose **Preview on board** on a model. Item drafts can select the corresponding mark. Public weather and trade still use their existing signals. Inspecting a specimen represents neither a forecast nor a relief action.

| Region | Collection |
|---|---|
| Tern March | Double-cone storm hoist, wrack-tooth drag, quay breach quilt, gale boot tree, surge witness stones |
| Ochre March | Evaporation witness pans, folding hide trough, root-water olla, sirocco veil bench, waterskin relief yoke |
| Rainward Weald | Slide-thread witness, brush-toe wattle, raft seed vault, reed mud pattens, debris wing boom |
| White Reach | Snow probe fan, snow-crust roller, ice-edge spreader, cornice crossbuck, hotstone hod |

The coast ranges from a high signal hoist to a low canvas patch with a rolled edge. Rainward equipment pairs a storage vessel on a raft with a broad pair of mud shoes. The gale boot tree's final silhouette gives each upturned boot a separate cuff, toe and heel. Geometry and marks are original Crownreach artwork. The model sources and asset checksums are indexed in [the manifest](manifest.json).

## Reproduction

Use Node with the repository lockfile (Three.js 0.180.0). From the project root:

```sh
node art/fieldworks-31/models.mjs
node art/fieldworks-02/proof.mjs --weather
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --weather
node tests/buyers-quay-trade.mjs --scene-placement
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
```

All 20 GLBs use one draw each and range from 284 to 1,496 triangles. All 20 marks rendered distinct alpha masks at both 24 and 32 pixels. Small-icon checks measure distinct shapes and coverage. Human recognition remains unmeasured.

Four regional specimens opened on the same developer test parcel at 1180 and 390 CSS pixels. The rendered bounds met the parcel surface, all four corners stayed on it, and ground picks survived the chart round trip. On the ordinary board, separate fixtures visited six real locations at normal, close and overview on desktop and emulated touch. Each width passed 660 Alder gate clearance probes and 168 roof sightlines. The board views and emulated phone checks used local Chromium.

The exact local Worker returned 698 original GLBs, 684 SVGs and 14 PNGs byte for byte to the developer fixture. An ordinary captain received 403 on all 1,396 private media URLs and requested zero catalog GLBs on normal 3D entry. Browsing emitted no game writes. A v23 charter, its pending order, regional stock, revision and serialized world survived candidate and rollback reads.

The local native-format archive contains 13 files and measures 3,331,562 bytes. The Worker is 7,251,872 bytes. Against the v23 rebuild, the normalized archive grew 43,576 bytes. Hosted acceptance remains untested for this batch.
