# Crownreach scene placement check

The local gameplay candidate is based on Fieldworks 20, `c9577fc52c5c77a945ffd9461ddc253c15bc6134`. Only `world/coast-mesh.js` changes the shipped client. All three corrections retain the number and dimensions of trees, buildings and field rows. They use the existing terrain triangles and add no draw loop, mesh batch or model download.

| Place | What the board showed | Change and measured result |
| --- | --- | --- |
| Alder Downs, C3, tile 24 | The tracks visible behind the catalogue specimen at Alder Weald belong to the neighbouring public gate. The same conifer was visible between its posts in the already-open v17 Tide 9 world. In a local Tide 4 game, foliage rose up to 0.245 world units over the cartway at 47 of 660 vertical samples. | Reserve the gate and open leaves during static tree placement. Replant the affected trees on the southwest shoulder, clear of the northern granary plot. Zero intruding samples at both widths. |
| Cairn Roads, D5, tile 52 | Both cottages had physically clear roofs. In the normal oblique close view the foreground pines masked 9 of 168 roof samples. An overhead projection found zero. | Plant the same three pines together on the back verge of this lane. Both footprints remain in place. Zero masked samples in either projection. |
| Amber Dye Gardens, Q4, tile 48 | The old farmhouse sat in the public porch. A finite edge/triangle test on the rendered meshes found 51 intersecting triangle pairs at the drying-floor stage and 64 at the roofed stage. | Keep the cottage, its crop rows and orchard together on the southwest ground of the same parcel. The loft, its entry, the east cart lane and the granary survey retain their locations. Zero intersecting pairs at both stages. |

## Playable coverage

- Local Google fixture captains used the exact single-binding Worker at its ordinary root. The six-location walk covered Alder Downs, Cairn Roads, Pearl Roads and the ferry entrance, Fennec Pans, Kingfisher Bend and Blue Gate at 1120 × 740 and 390 × 844. Both widths used reduced motion. Used the chart index, default place framing, close zoom and full 3D overview. The board changes camera elevation with zoom and offers no independent orbit. The overhead roof check is a diagnostic projection.
- Clicked or tapped the actual gate apron and smaller cottage roof and checked the same selected parcel in 2D. Mouse and emulated touch drags across the wharf moved the camera without opening an inspector. Inspection issued zero non-GET requests. Full saved world contents matched before and after.
- Two paid salt shipments funded the existing floor and roof actions in a disposable world. A third captain saw the settled floor or loft at the same Tide 12. Capacity was six versus seven, and both meshes and selection bounds remained stable across restarts. The selected roof occupied the same desktop bounds before and after, (413,327) to (568,479). Phone bounds were (90,332) to (215,455). Sealed construction and the builder's receipt remained private.
- A synthetic captain commissioned and shipped real cord. At Tide 7 the canoe lay beside the Kingfisher landing at (-40.5851, -0.036, 1.66). Six hull-footprint samples found zero points on the raised bank. Desktop click and touch opened Kingfisher Bend. The unrelated captain had no private cargo. This fixture replays the existing freight resolver on disposable copies and preserves the deadline.
- The open production tab showed the Tide 9 Alder gate and conifer. Live inspection was passive. All corrective, order, reload and material-access tests ran locally.

## Reproduce

Build with `node scripts/build-site-world.mjs`, then run:

```text
node tests/buyers-quay-trade.mjs --scene-placement
node tests/buyers-quay-trade.mjs --scene-berth
node tests/buyers-quay-trade.mjs --scene-upgrade
node --test world/downs.test.mjs world/fishery.test.mjs world/jungle.test.mjs world/winter.test.mjs
node tests/site-world-release.mjs
node tests/harbour-release.mjs
node tests/catalog-media-roundtrip.mjs
python tests/fieldworks-package-size.py --base c9577fc --gate-v12
```

For a before comparison use the same scene harness against the uncorrected built Worker and add `--placement-before` to the placement and upgrade commands. Results and PNGs are written under `outputs/scene-placement`. The representative comparisons crop both shots identically. They contain only synthetic player views.

All 63 regional regression tests passed. The compiled Worker returned 434 original GLBs, 420 SVGs and 14 PNGs byte-for-byte to the authorized fixture and denied the ordinary captain all 868 private URLs. The thirteen-file archive measured 2,730,324 bytes, 662 bytes above Fieldworks 20. Its SHA-256 is `25e3cb596a10fc9068c6895c3833429874e7c5f04df91a056af176f1f3aceda6`. The 5,866,093-byte Worker has SHA-256 `eca75ab3f17fe05aed7d1c094fd17a67b910afbe25ce5b10f393ce75f1e18dd3`.

Sampling covered specific built states, landings and coast parcels. Physical-phone input, device-specific depth flicker, every title/weather combination and continuous collision along every freight journey remain unverified.
