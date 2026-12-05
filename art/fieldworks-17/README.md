# Workshop Yards

Fieldworks 17 opens the Crafting and Industry shelf with 22 model and icon pairs. In the offline backup, open `workshop-gallery.html` to browse the rendered pieces by name or region. In the game, a developer can open the Harbour Register, choose **Crafting and Industry** and inspect each model on a parcel.

| Region | Pieces |
| --- | --- |
| Tern March (7) | Alder flaking horse, sail seam clamp, seated oarblade shaver, sheave pole lathe, candle dipping yoke, mirror finishing frame, luthier's rib form |
| Rainward Weald (5) | Deckle vat, resist printing table, bast scutching drum, seated basket braider, bamboo flute cradle |
| White Reach (5) | Stave jointer, runner bending form, felt drying loft, snowshoe lacer, felt rolling table |
| Ochre March (5) | Glaze dipping bench, voussoir setting frame, copper raising stake, lantern glazer's shop, tinsmith's folding beam |

Sixteen workshop props, three working figures and three structures have one-cell parcel metadata. Each GLB renders in one draw. The collection contains 11,674 triangles and 666,236 raw GLB bytes. Every entry has an original editable recipe, a separate hand-drawn mark, stable ID, region, dimensions and model/icon digests in `manifest.json`. The 21 workshop specimens beyond Alder are developer previews and selectable item marks. They do not add new professions or production rules.

## Public rope at Alder

The flaking horse has two pairs of horns. A figure-eight of rope on a pair means one finished hawser is available on the public repair rack. Empty horns remain visible when cargo is still on the water or after someone takes a coil for repairs. The ordinary board draws the same original geometry as the editor, fitted to the existing quay. The board uses the public stock count. A sealed dispatch, reserved berth or private receipt cannot put a coil on the rail.

In a synthetic packaged-Worker rehearsal the carrier commissioned a hawser for one store on Tide 4 and filed the haul on Tide 5. On Tide 6 the cargo was aboard and the rail empty. At Tide 7 the delivered branch paid the carrier two credits and showed one coil. In the matched branch the carrier kept the hawser at the loom and Alder showed empty horns. A different captain later paid three stores to rig the lift. Settlement on Tide 13 used the coil, provided two timber loads and recorded reopening on Tide 16. The observer could see and pick the public fixture without access to another captain's order or earnings. The local resolver replayed the saved action deterministically and the Worker reopened the disposable D1 store.

At the same desktop camera the empty and loaded horse occupied 169 by 121 CSS pixels. On a 390 by 844 emulated screen it occupied 193 by 138. Empty, one-coil and two-coil geometry used 132, 524 and 916 triangles in the existing batch. The cue is static. The captures `workshop-before-1120.png` and `workshop-after-1120.png` show the two branches at the same tide. `workshop-after-390.png` shows touch scale. These are Chromium measurements on Windows.

## Catalog and package checks

All 22 models passed the actual board loader. Each mark produced a different silhouette at 24 and 32 pixels. Desktop keyboard and emulated touch opened contrasting specimens on the board. A regular captain fetched zero original catalog GLBs during startup. Existing server-side role checks denied original media to a regular account and permitted the synthetic developer. The edit, publish, replace, retire and pinned-world replay passed. The v14 save with an outstanding private order also reopened in this package and again in the v14 Worker with unchanged serialized world.

| Build | Raw Worker bytes | Normalized 13-file archive bytes |
| --- | ---: | ---: |
| v16, ee8025d | 5,262,995 | 2,693,282 |
| Fieldworks 17 | 5,361,145 | 2,759,600 |

Where a thumbnail contains the registered drawing verbatim, the packer stores its title/prefix and uses that revision's drawing for the response. Other thumbnails keep their own bytes. All 342 SVG and 356 GLB responses compared byte-for-byte with the originals. With the same new art and full-length SVG bodies, the archive measured 2,801,535 bytes. Sharing exact drawing data saved 41,935 bytes.

The verified local archive is 628 bytes inside the project's demonstrated 2,760,228-byte envelope. Hosting acceptance and physical phone behavior require separate checks. The backup's checksum manifest identifies the editable and game-ready archives independently. The next art batch will need a fresh package measurement.

## Reproduce locally

```powershell
node art/fieldworks-17/models.mjs
node scripts/build-site-world.mjs
node tests/compact-catalog.mjs
node tests/site-world-release.mjs
node tests/harbour-release.mjs
node tests/harbour-browser.mjs
node tests/pilotage-browser.mjs --workshops
node tests/buyers-quay-trade.mjs --workshop
node art/fieldworks-02/proof.mjs --workshops
python tests/fieldworks-package-size.py --base ee8025d --gate-v12 --write-archive outputs/fieldworks-17/fieldworks-17.tgz
python tests/fieldworks-package-size.py --base f090712 --rejoin-v14 --gate-v12
```
