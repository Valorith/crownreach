# Hearths and Lanes | Crownreach Fieldworks 13

Open `index.html` in the extracted game-ready archive to browse the 22 models by name or region. The Harbour Register has the same models under **Towns and housing**. Choose **Preview on board** to see a model at its original scale. The housing marks can also be selected when editing an item.

| Place | Housing and street forms |
|---|---|
| Tern March | Bedroll windbreak, overturned-keel bothy, catslide saltbox, netters' bunk row, pulley clothes green, Reedbank doorstone and covered street gallery |
| Ochre March | Sunclay cone home, split windcatcher, shaded family court, stairlane terrace and lattice lane seat |
| White Reach | Turf-door dugout, high-gable loft, whaleback hearth hall, snowbridge tenements and snowshoe porch |
| Rainward Weald | Palm-bend bivouac, floodstep stilt home, raised-mat longhouse, sisters' gallery and rainchain wash court |

## The two Reedbank entrances

Follow two paid salt deliveries to the working quay. A captain can spend one store and one credit on the drying floor, which opens the sixth public rack. A second captain can spend one store and two credits to roof it, opening the seventh rack. The floor's limestone stoop stays in place under the new stepped green canopy. Both entrances select the existing building. A private order adds no public geometry until it settles. The other 20 models are library choices with matching item marks. This batch introduces no housing-capacity rule.

The desktop captures show the two outcomes at Tide 12 with the same camera matrix and tile origin. Chrome at 390 px also selected the loft by its porch and preserved the building in the 2D chart. The fixture used ordinary filed orders and the deterministic freight resolver, with an independent observer and a cold restart. The held-out v14 Worker created and re-read a synthetic charter and sealed order before and after the new Worker read them. The revision and serialized world stayed identical across those reads.

## Art and restore

All dimensions use local game units. All 22 ground origins, model digests, icon digests and unique position buffers passed the packaged loader. This batch has 8,062 triangles and 535,916 GLB bytes, one mesh per model. On the actual public works the 120-face doorstone or 456-face gallery merges into its existing mesh. Each of the 22 marks had a distinct alpha silhouette at both 24 and 32 px. The narrow test used Chromium touch emulation with reduced motion. Physical-device frame times and unaided human recognition remain unmeasured.

The manifest records stable IDs, original sources, region, provenance, footprint and play use. In the editable archive, run `node art/fieldworks-13/models.mjs` with Node 24. The licensed Three.js dependency subset is included. The game-ready archive holds the standalone searchable gallery, all 22 GLBs and all 22 SVGs.

## Local release evidence

| Package measurement (bytes) | v14 | Housing, embedded | Housing, detached prototype |
|---|---:|---:|---:|
| Raw Worker | 5,254,707 | 5,410,181 | 2,593,691 |
| Comparable normalized deployment archive | 2,745,074 | 2,836,775 | 831,072 |

The embedded candidate exceeds the project's previously demonstrated v12 envelope by 76,547 bytes. Hold public release. This threshold records a successful historical deployment and does not establish the service's maximum. The prototype stored and verified 512 real objects totaling 12,329,708 bytes using disposable local D1 and R2. In the narrow editor, the first 24-card page initially loaded ten thumbnails in the measured session. Ordinary play requested zero private meshes or catalog files. Older digest-addressed editions survived activation, rollback and cold restart. Missing art fell back and corrupt geometry failed closed.

The native Sites storage guide supports server-side R2 for files and D1 for metadata. A later separately authorized, isolated hosted rehearsal must still demonstrate a verified operator populating and reading the complete edition, activation after a full digest check, old-edition readback, rollback and ordinary-player denial. Keep the v14 embedded deployment until that proof or a smaller fully tested embedded candidate exists.

### Reproduce from the project checkout

```text
node art/fieldworks-13/models.mjs
node scripts/build-site-world.mjs
node tests/buyers-quay-trade.mjs --reedbank
node tests/pilotage-browser.mjs --hearths
node tests/harbour-release.mjs
node tests/harbour-browser.mjs
node tests/compact-catalog.mjs
node tests/site-world-release.mjs
node tests/immutable-media/rehearse.mjs
node tests/pilotage-storage-browser.mjs --hearths
python tests/fieldworks-package-size.py --base f090712 --rejoin-v14
node art/fieldworks-02/proof.mjs --hearths
python art/fieldworks-03/backup.py --hearths <new-staging-directory>
```
