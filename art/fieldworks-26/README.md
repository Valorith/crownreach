# Expeditions · Fieldworks 26

Open **frontiers-gallery.html** in the staged backup to browse all 50 pieces by name or region. The images and item marks are embedded, so the gallery also works offline. The two ZIPs hold the 30 additions in this edition. Fieldworks 25 holds the first 20.

| Region | Added | Shelf total | Examples |
| --- | ---: | ---: | --- |
| Tern March | 8 | 13 | A wheel for pacing the coast, a headland observation chair and a five-seat parley circle |
| Ochre March | 8 | 13 | An A-frame and plumb bob, a tactile relief map and an interpreter carrying a tablet |
| Rainward Weald | 7 | 12 | A folding pictograph screen, a coracle for collecting samples and a moth sheet hung over a lamp |
| White Reach | 7 | 12 | Paired boundary stones with interlocking profiles, an ice-lead sampling net and a hooded sky observer's seat |

Each addition has its own grounded parcel model and hand-drawn item mark. The new specimens range from 272 to 1,212 triangles in a single draw each. The Harbour Register exposes them to an authorized developer for parcel preview and item-icon selection. They introduce no new expedition actions. The existing ordinary-play example is the harbour diopter while comparing prospective moorings.

## What the harbour sight shows

At Hearth Quay the projected landings were either both open or both held in two same-tide synthetic ownership layouts. Only the held layout crossed the aperture. At 1,120 px the sight measured 51 × 71 CSS pixels close and 36 × 49 intermediate. At 390 px it measured 64 × 90 and 45 × 63. The four leg centres seated 0.003 world units into the first land surface under the feet. In all 12 views its centre remained on the canvas. At overview the sight occupied 2–3 pixels. Open **diopter-comparison.png** for native-size crops of the close and intermediate views.

## Verification

The exact Worker served all 50 shelf models and marks to a synthetic developer with their original hashes. The models had 50 distinct unpainted position buffers. The marks had 50 distinct alpha masks at both 24 and 32 px. Four representative specimens opened through the Register on desktop keyboard and 390 px emulated touch. A synthetic ordinary captain selected Galehaven in the chart and returned to the same place in 3D. Inspection left the stored revision and world intact.

Across the wider catalogue, the Worker reproduced 578 GLBs, 564 SVGs and 14 PNGs byte for byte. An ordinary account was denied all 1,156 private URLs. The v20 upgrade and rollback fixture retained the same charter, pending private order, stock, revision and serialized world. Physical-handset rendering, unaided recognition and hosted acceptance require separate checks.

The local native Sites archive contained 13 verified files, 2,973,419 bytes, SHA-256 `3680e8719a2e1867e0e207776a82f3367ea392abc6ee4e28e8320f3e792105b9`. Its raw Worker was 6,516,462 bytes. Under the same normalized packing method, the increment over Fieldworks 25 was 58,005 bytes. Local archive verification ends before a hosted save.

## Reproduce

```text
node art/fieldworks-26/models.mjs
node scripts/build-site-world.mjs
node art/fieldworks-02/proof.mjs --expeditions
node tests/pilotage-browser.mjs --expeditions
node tests/frontier-survey.mjs --expeditions
python tests/frontier-sight-plate.py
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
```

Run the first command from the extracted editable-source root with Node 24 to rebuild the exported models, icons and manifest offline. The game-ready export includes original hashes and a portable preview index. The reserve gallery covers both editions.
