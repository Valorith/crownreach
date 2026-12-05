# Culture, Faith and Festivals · Fieldworks 33

This first shelf contains 20 original models with matching item marks. In the developer Harbour Register, choose **Culture, faith and festivals** and search a name from the table. Each model opens on the private land preview parcel. The ordinary board has no festival schedule or religious activity associated with these props.

| Region | Five specimens |
|---|---|
| Tern March | Harbour lyre, tide-ring quoits, homecoming keel arch, shell-light litter, sailcloth puppet booth |
| Ochre March | Ochre jar drums, six-pit seed court, first-shade crown, feast carpet trestle, split sun door |
| Rainward Weald | Reedwing pipes, fan-mask rest, leaf-light steps, vine swing portal, Four Rains bowl tree |
| White Reach | Fork-scroll fiddle, pebble slide end, ice-light window, story-cloak keeper, midwinter spoon chime |

The keel arch pairs bent wooden ribs over a hanging return ring. The desert monument uses two solid piers around a sun disk. The winter memorial admits light between upright ice slivers. Each uses a different outline for the opening and a different footing. The games likewise have different playing surfaces, pieces and silhouettes.

## Sources and reproduction

The shelf manifest records stable IDs, regional and functional tags, footprint, bounds, triangle count and SHA-256 digests. Original meshes are authored in `festival.mjs`. The matching hand-drawn paths live in `world/festival-marks.js`. Both feed the existing game loaders. Use the repository's installed Node and Three.js dependencies.

```sh
node art/fieldworks-33/models.mjs
node art/fieldworks-02/proof.mjs --festivals
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --festivals
node tests/buyers-quay-trade.mjs --scene-placement
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
```

## Local verification

All 20 GLBs render in one draw each, have distinct vertex positions, sit on the zero plane and fit one parcel. They range from 332 to 1,884 triangles. All 20 marks produce unique silhouette masks at both 24 and 32 px. The lyre, split sun door, vine swing and ice-light window were previewed in Chrome at 1,180 and 390 CSS pixels. Every tested base had zero measured ground gap. All four footprint corners hit the preview tile, and selecting adjacent ground survived the round trip through the 2D chart. Fine strings and hanging details merge at district distance, where the surrounding frame supplies the silhouette.

The ordinary regional fixtures covered Alder Downs, Cairn Roads, Fennec Pans, Kingfisher Bend, Blue Gate and Pearl Roads, including close views and a shared overview. Alder Downs had zero gate intrusions in 660 samples per width. Cairn Roads had zero blocked roof samples in 168 camera sightlines per width. Phone results use touch emulation and reduced motion.

The packaged Worker matched 748 original GLBs, 734 SVGs and 14 PNGs byte for byte. An ordinary synthetic captain received 403 on all 1,496 protected media URLs and loaded zero catalog GLBs at startup. The inspection journey sent only GET requests. A v24 charter and private order survived candidate rejoin and v24 rollback with identical world bytes, revision and regional stock.

The local 13-file Sites archive measured 3,436,596 bytes (SHA-256 `a941ffd3aaa33be92f1cae04ab524172b9b47a00137c4831606f6cd051123a9a`). The raw Worker was 7,502,393 bytes. Using identical archive settings for both builds, the compressed increase over v24 was 46,172 bytes. Hosted acceptance and physical-device performance were outside this partial collection.
