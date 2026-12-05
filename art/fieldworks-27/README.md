# Fieldworks 27 · Terrain and Landmarks

Open **landforms-gallery.html** in the staged backup to browse the 20 models offline. The contact sheet puts each original mark beside its sculpt. The game-ready archive includes the actual GLB and SVG files. The editable archive includes the original geometry, mark paths, board recipe and an offline rebuild dependency.

| Region | Landforms |
| --- | --- |
| Tern March | Kingshollow saddle, Chalk eye, Organ headland, Shingle crook, Intertidal bench |
| Ochre March | Wind table, Crescent slipface, Amber slot, Fluted badlands, Desert rose |
| Rainward Weald | Buttress islet, Oxbow mudscroll, Karst needles, Banded cutbank, Braided gravel bars |
| White Reach | Windlip cornice, Blue serac, Cirque amphitheatre, Perched erratic, Ribbon glacier |

## On the board

Visit **Kingshollow Pass (H4)** from either view. Its former three-peak silhouette rose highest in the middle of the named pass. Two sloping rock shoulders now frame the open ground. The public terrain mesh uses the same sculpt as the catalog original, seated on the tile's actual surface. The change adds no route, income or travel effect. The other 19 pieces are available in the developer's Harbour Register. Each item mark is also selectable there.

## Reproduce the checks

Run these commands from the repository with the existing Node dependencies and Chrome available.

```text
node art/fieldworks-27/models.mjs
node scripts/build-site-world.mjs
node tests/kingshollow-views.mjs
node tests/pilotage-browser.mjs --landforms
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
node art/fieldworks-02/proof.mjs --landforms
```

For the matched pair, run the board probe with `--before` against the built v21 Worker first, then run it normally against the candidate. `python art/fieldworks-27/comparison.py` lays out native-pixel crops from the two runs. The report records vertical ray heights, visible canvas targets and the extent of elevated ground at each zoom. At close desktop zoom the selected-place inspector covers part of the eastern shoulder. Both shoulders are exposed at 390 px. The full phone overview reduces the landform to approximately seven pixels across. Recognition by first-time players and performance on physical phones remain unmeasured.

The GLBs use one draw each and range from 112 to 948 triangles. The ordinary board batches the two shoulders with the existing land and makes no catalog-original request. Developer previews, ordinary access denials and save rejoin/rollback were exercised with disposable local identities.
