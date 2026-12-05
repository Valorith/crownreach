# Fieldworks 25 · Frontiers

Twenty original model and icon pairs begin the Exploration, Diplomacy and Frontiers collection. Each fits one land parcel, uses one vertex-painted mesh and has a ground-level origin. Geometry ranges from 160 to 1,504 triangles.

| Region | Five pieces |
| --- | --- |
| Tern March | Harbour diopter, tide chart drafter, parley fly, leadline field case, horizon armillary |
| Ochre March | Shadow fan dial, wadi flash mirror, guest water carpet, shale ledge bivouac, window cairn |
| Rainward Weald | Canopy listening hide, botanist field press, river knot chart, rainfly hammock, shell-token envoy |
| White Reach | Crescent snow bivvy, ice-core cradle, polar sky fan, paired fog pennons, snow profile trench |

In the developer Harbour Register, select **Exploration, diplomacy and frontiers** to browse the originals. Each entry has a board preview and a selectable item mark. The portable **frontiers-gallery.html** embeds all twenty rendered portraits and marks and supports offline search.

## Ordinary play

From **Choose a charter**, select **Free merchant** and open the mooring comparison. The harbour diopter stands beside the port being inspected. When the current survey reports zero open landings and at least one held approach, two wooden slats cross its brass aperture. An unbarred aperture alone makes no promise about a bid or its outcome. The existing inspector supplies the counts and any challenge timing.

The issued GLB and the low-cost board representation share the sight's beam layout. The board version follows the actual terrain under each foot and uses four-sided stock in the existing render batch. The other nineteen pieces are editor specimens. Selecting a parley shelter, guest carpet or envoy in the editor creates no agreement.

## Verification

The local Worker comparison uses two disposable ownership layouts on the same tide. At Hearth Quay they project two open and zero held approaches, or zero open and two held. A visiting synthetic captain compares each layout on the 3D board. The close sight occupies 51 × 71 CSS pixels at desktop width and 64 × 90 at 390 px. Its centre is clear of HTML controls in all eight captures. At the full overview the model is only 2–3 pixels wide; use close inspection to distinguish the aperture. The ownership layouts are synthetic starting states, not live conquests.

All twenty originals pass the board loader and have unique unpainted position buffers. All twenty marks have distinct alpha masks at both 24 and 32 pixels. Desktop keyboard and emulated touch open four representative board specimens across the four biomes. Inspection preserves the stored revision and world. The upgrade and rollback check reads the same synthetic charter and private order from v20, the candidate, then v20 again. A physical handset and unaided player recognition remain untested.

## Rebuild and check

```text
node art/fieldworks-25/models.mjs
node scripts/build-site-world.mjs
node art/fieldworks-02/proof.mjs --frontiers
node tests/pilotage-browser.mjs --frontiers
node tests/frontier-survey.mjs
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
python tests/fieldworks-package-size.py --base b2a7bfe --local-archive outputs/fieldworks-25/frontiers-reviewed.local-qa.tgz --report outputs/fieldworks-25/package-results.json --rejoin-baseline
```

Extract **editable-source.zip** and run the first command with Node 24 to rebuild the models, SVGs and manifest offline. **game-ready.zip** contains the exports and searchable preview. The adjacent checkpoint records the source revision, byte sizes and SHA-256 digests.
