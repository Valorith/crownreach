# Courts and Quarters | Crownreach Fieldworks 14

Open **housing-gallery.html** from the backup folder to see and search all 50 housing models offline. The game-ready archive includes the 28 new GLBs and matching SVGs. Extract it and open **index.html** for links to individual files. In the Harbour Register, choose **Towns and housing** and select **Preview on board**. The first 22 housing entries retain their original model and icon digests.

| Region | Seven new choices |
|---|---|
| Tern March | Cooper's yard lodging, tenement over a through-arch, round lantern lodgings, oriel merchant home, stair-entry flat, bake-oven close, boot-scrape threshold |
| White Reach | Cooper's roundhouse, sawtooth weavers' rooms, chimney-back duplex, frostgate flats, sledwright through-house, corner oriel rooms, winter bath court |
| Ochre March | Caravanserai gate lodge, cliff-pocket village, potters' roof rooms, dovecote family tower, clothshade lane, reed-vault bunks, blue-tile guest iwan |
| Rainward Weald | Raft-court dwelling, bamboo-screen duplex, fig-crutch tree lodge, two-hearth cook court, matmakers' roof yard, sling-cradle nook, stairwell pot garden |

## Play it at Reedbank

Take the first standard salt load from Rose Steps by barge. The matched Tide 8 fixture paid its carrier five credits. An independent captain saw the cooper's lodging beside the same jetty and old shed. A timber hoop hangs below the upstairs dormer, with the existing sign and casks alongside. The building draws from the same original geometry as the editor specimen. The game uses its existing first trade-growth stage and keeps the original cottage's position and picking behavior. The other 27 additions are editor specimens with selectable item icons.

The before/after desktop captures use the same camera at Tide 8. With no sale there are zero lodging faces. After the sale there are 167, in the quay's existing render batch. Picking the finished building in the emulated 390 px view opened the same market as the chart. A private order and the five-credit receipt stayed with their captain. The later Reedbank floor and roof still worked for two independent builders: their same-tide branches gave six and seven public racks. Tests filed orders through the actual packaged local game, replayed the freight resolver in disposable storage, then reopened the Worker. They did not exercise hosted timekeeping or a physical phone.

## Art and verification

This edition adds 700,256 GLB bytes and 11,813 triangles. Each model has a grounded origin and a single mesh. The region libraries and marks are original Crownreach sources named in the manifest. In the editor test all 50 housing model/mark pairs matched their digests; the 50 geometry buffers and both sets of 50 raster silhouettes (24 and 32 px) were distinct. All 284 catalog models decoded byte-for-byte. Eleven corruption fixtures failed closed. The full mark picker contains 346 entries.

A synthetic v14 captain with an existing sealed order and regional stock could be reopened on the current Worker and read again on v14. Both the revision and saved world bytes were identical. The local browser checks covered verified synthetic developer and player roles, denial of private assets, desktop keyboard selection, narrow touch, import, activation, replace, retire and reload. The ordinary 3D opening requested zero catalog meshes.

## Reproduce

With the editable-source ZIP extracted, run `node art/fieldworks-14/models.mjs` on Node 24 to rebuild all exports offline. The archive includes the required licensed Three.js modules. In the checkout, build with `node scripts/build-site-world.mjs` and run:

```text
node tests/buyers-quay-trade.mjs --reedbank --quarters
node tests/pilotage-browser.mjs --quarters
node tests/site-world-release.mjs
node tests/harbour-release.mjs
node tests/harbour-browser.mjs
node tests/compact-catalog.mjs
node --test world/fishery.test.mjs
node tests/immutable-media/rehearse.mjs
node tests/pilotage-storage-browser.mjs --quarters
python tests/fieldworks-package-size.py --base f090712 --rejoin-v14
node art/fieldworks-02/proof.mjs --hearths
node art/fieldworks-02/proof.mjs --quarters
python art/fieldworks-03/backup.py --quarters <new-staging-directory>
```

The backup contains an exact local QA Worker, gzip-compressed outside the game-ready art archive. The embedded Worker measures 5,611,034 bytes and the comparable normalized deployment archive measures 2,954,366 bytes. That adds 117,591 archive bytes to Fieldworks 13 and exceeds the historical 2,760,228-byte release gate by 194,138 bytes. Keep the release on hold. See **DELIVERY.md** for the native hosting contract and pricing, and **local-prototype-results.json** for the detached rehearsal.
