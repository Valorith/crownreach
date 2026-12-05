# Market Day — Crownreach Fieldworks 11

Open `index.html` in the extracted game-ready archive to browse the miniatures and see their marks at 24 and 32 pixels. Each entry links to its original GLB and SVG. In the developer Harbour Register, choose **Commerce and markets**, search by name or region, and choose **Preview on board**. Search **fieldworks-11** to see this edition alone.

## At Rose Steps

Two dark dishes stand on a trestle at the front of the salt yard. Each available lot puts a pale salt sample in one dish. The counter shows the public source stock even after a captain files a private order. Select the counter to inspect both routes, the loading cost and the current Galehaven bid. Review a route before confirming it. The destination settles payment on arrival.

The full counter on the editor parcel uses the same drawing as the public piece. The other miniatures are editor specimens with selectable item marks. Existing items retain their pinned icons and editions. The designs introduce no new services or trade rules.

## Rebuild and verify

Run `node art/fieldworks-11/models.mjs` inside the editable-source archive. The source pack contains the original recipes, icon artwork, counter geometry and the Three.js files and license needed for an offline rebuild. The game-ready pack contains the 20 GLBs, 20 SVGs, searchable illustrated gallery and SHA-256 manifest. Models use one grounded, Y-up parcel and a single painted mesh.

From the development checkout:

```text
node art/fieldworks-11/models.mjs
node scripts/build-site-world.mjs
node tests/market-day-trade.mjs
node tests/pilotage-browser.mjs --market-day
node tests/compact-catalog.mjs
node tests/harbour-release.mjs
node tests/harbour-browser.mjs
node tests/site-world-release.mjs
node art/fieldworks-02/proof.mjs --market-day
python tests/fieldworks-package-size.py --base b501d35 --gate-v12
python art/fieldworks-03/backup.py --market-day <unused-destination>
```

The private originals are embedded in the compact Worker. Inspecting the public yard uses source geometry in the existing stock batch, with no private mesh fetch, additional board draw call or animation loop. Archive comparison uses the same normalized tar/gzip format for both builds.

## Checkpoint measurements

The 20 single-draw models range from 288 to 2,168 triangles and use 1,032,056 GLB bytes in total. All 24 Commerce marks, including the four earlier marks, have distinct monochrome silhouettes at both icon sizes. The full, half and empty sampling board uses 288, 256 and 224 triangles respectively in the existing stock mesh.

On the v13 compact packaging path, the raw Worker grew from 4,764,489 to 4,997,553 bytes. The normalized deployment archive grew from 2,436,514 to 2,585,244 bytes (+148,730). That leaves 174,984 bytes below the locally rebuilt, previously deployed v12 comparison. The hosted size limit and performance on physical phones were not measured in this local art checkpoint.

In the packaged local world, the desktop and 390 px captains each saw one available lot, a current Galehaven bid of 5 credits and a loading cost of 2 stores. The ridge was forecast to arrive on Tide 10 and the barge on Tide 8. Both bookings survived reload and inspection on the chart and 3D board. Neither captain could see the other's order. A detached comparison of the same orders through the cargo resolver produced zero lots after loading, versus two when the orders were withheld. The browser run ended at booking.
