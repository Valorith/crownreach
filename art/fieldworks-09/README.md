# Field and Fold · Crownreach Fieldworks 09

Open `index.html` in the extracted game-ready archive to see the model portraits, compare marks at 24 and 32 pixels, and download a GLB. The source archive includes the generator, both sets of editable drawing instructions and the Three.js files and license needed to rebuild offline. Run `node art/fieldworks-09/models.mjs` from its extracted root. Coordinates are Y-up and each grounded model occupies one preview parcel. Geometry and marks are original Crownreach artwork. All rights reserved by the project owner.

## The farming shelf

The four earlier pairs are the grain stook, espalier, fruit picker and straw skep. This edition adds nineteen. Search **farmstead** in the developer Harbour Register to see the batch, or choose **Livestock** for the ox, goat and geese. Each mark can be selected for an item draft. The game’s existing item editions keep their original assignments.

| Use | New models |
|---|---|
| Field crops | Climbing bean tripod, stepped rice beds, snowmelt cold frame, croft pear tree |
| Field labor | Winnowing crew, terrace reaper, high croft herder |
| Livestock | Ochre yoke ox, crag milk goat, paddy goose and gosling |
| Processing and transport | Stone threshing ring, mill grain dray, raised grain bin, butter dasher, orchard screw press |
| Farm infrastructure | Crossbuck fodder rack, wattle fold gate, crowkeeper coat, floodplain duck house |

The mill grain dray is the ordinary-play specimen. Its two visible sacks mark a settled issue of grist to the public packet depot. An active mill with no transfer that tide parks the empty cart by the stone yard. Loss of the keeper removes the cart. The mill mesh and the editor export share the same original drawing. The other eighteen miniatures are editor specimens. None adds a budget, yield or animal simulation.

## Verification

Two synthetic captains used the exact packaged Worker. An established, supplied Alder parish with one reserve was the setup. The keeper filed a legal three-store mill refit. The existing build and allocation resolvers produced the issue for Tide 5. One reserve became one public lot at Tern. Without an open commission, the otherwise matching mill kept its reserve and the rack stayed empty. The second captain filed for the lot and the existing freight resolver paid three stores and two standing at Tide 10. Order filing used the Worker; settlement used detached copies and ordinary game resolver calls. No wall clock or deadline was advanced.

At 1120 and 390 CSS pixels the client drew the mill and dray in one mesh. The cart alone uses 304 empty or 496 loaded triangles. The carrier saw the public transfer and could inspect freight without reading the keeper’s reserve. Each exported model has one mesh, one material and 172–2,088 triangles. The 19 models have different unpainted geometry and all 19 marks have different alpha silhouettes at both tested sizes. This measures pixel distinction. Physical phone performance and unaided recognition need a separate playtest.

**Local checks**

```text
node art/fieldworks-09/models.mjs
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --farmstead
node tests/farmstead-transfer.mjs
node tests/harbour-release.mjs
node tests/harbour-browser.mjs
node tests/site-world-release.mjs
node tests/site-world-browser.mjs --rehearse
node tests/naval-coverage.mjs
node art/fieldworks-02/proof.mjs --farmstead
python tests/fieldworks-package-size.py --base 72df488
python art/fieldworks-03/backup.py --farmstead <new-empty-destination>
```

## Delivery budget

The v12 comparator is 5,129,981 Worker bytes and 2,760,228 bytes in the reproducible compressed deployment envelope. This candidate uses 5,413,739 and 2,954,702 bytes respectively. The envelope's binary-media share is 2,161,048 bytes. Worker SHA-256 is `ec7d88dbda8449c5a61a817da13bf4c6b4237f1475969450e1e542dacb4b5299`. The ordinary client requested zero catalog GLBs or private thumbnails at startup. The embedded files still count toward deployment size.

Before producing hundreds more pairs, compare the measured package delta per batch and the ordinary world’s private-request count. Before switching delivery, rehearse a single icon and GLB on an independently authorized isolated native Sites target with existing D1 and private file storage. Stage by digest, verify stored MIME type, size and SHA-256, then activate a revision. Reopen the old pin and check access as a regular captain, test missing/corrupt content and restore the preceding revision. The existing local prototype is described in `tests/immutable-media/README.md`. An isolated hosted upload/read/rollback and this candidate’s hosted size acceptance remain unverified. The archive here contains only artwork, its sources and previews.
