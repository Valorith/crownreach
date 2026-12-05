# Culture, Faith and Festivals · complete shelf

Fieldworks 34 adds 30 models and matching item marks to the 20 in Fieldworks 33. In the developer Harbour Register, choose **Culture, faith and festivals** to see the full shelf. Each miniature is available for a private parcel preview. The collection represents fictional community traditions. It introduces no festival calendar, active faith, or changes to the ordinary world.

| Biome | New | Total | What to look for |
|---|---:|---:|---|
| Tern March | 8 | 13 | Suspended fish on a roundabout, concertina folds, nine skittles in a diamond, a bench set with a pair of empty boots |
| Ochre March | 7 | 12 | A shadow disc and animal puppet on a screen, spinning tops in a terracotta arena, crescent-shaped loaves, a seven-name memorial stone |
| Rainward Weald | 8 | 13 | A stilt dancer, a frog-shaped percussion scraper, a woven fish effigy, a circle of driftwood storytelling seats |
| White Reach | 7 | 12 | A cradled horn, an open-sided ice dice tower, a star quilt, a snow-roofed lantern house |

## Reproduce and inspect

Run these commands with the project's installed dependencies. The two manifests retain the stable IDs, region, footprint, editable source path, rights and file digests. The gallery combines both generations.

```sh
node art/fieldworks-33/models.mjs
node art/fieldworks-34/models.mjs
node art/fieldworks-02/proof.mjs --traditions
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --traditions
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
node tests/buyers-quay-trade.mjs --scene-placement
```

All 50 models have distinct vertices, one draw each and bounds within one parcel. The full set has 50 distinct rendered silhouette masks at both 24 and 32 CSS pixels. Private preview checks used the shoal roundabout, shadow-disc theatre, stilt dancer and midnight lantern house. At 1,180 and 390 CSS pixels, measured ground gap was zero, all footprint corners hit the parcel, and selecting adjacent ground persisted through a chart round trip. At district distance the miniature's frame remains more legible than its small decorations. Phone results use Chrome touch emulation and reduced motion.

The separate ordinary-board regression covered six sites across all four regions, including close and overview views. At 1,120 and 390 px, the Alder gate had zero intrusions among 660 samples per width and Cairn cottage roofs had zero blocked camera samples among 168 per width. The register and private preview use GET requests. Ordinary 3D startup fetched no catalog meshes. The packaged Worker returned 403 for every protected original and thumbnail requested by an ordinary synthetic captain.

The package comparison uses v24 commit `d84559b`. Rejoining the candidate and then v24 preserved the charter, pending private order, stock, revision and serialized world. Production acceptance and physical-device testing are separate checks.

The exact local 13-file native archive was 3,509,425 bytes, SHA-256 `39630ccf8839466f2e64a11a36b2c4b71c788d90bf244b7de0cfd4d72cc72b72`. The Worker was 7,665,729 bytes. The like-for-like compressed increase from v24 was 117,571 bytes.
