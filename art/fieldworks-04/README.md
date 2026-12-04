# Fieldworks 04 · Freight Landing

Twenty original miniatures each have one matching 24-unit SVG mark. The batch contributes 14 pairs to Naval and Harbors, four to Overland Transport and Logistics, and two to Civil Engineering and Waterworks. An empty and a loaded carrier are counted once. The manifest records pack, biome, role, footprint, export paths, hashes, bounds and triangle counts for each pair.

## Where to see them

In the local candidate, an authorized developer opens the Harbour Register, searches for **Naval**, **Overland Logistics** or **Waterworks**, then chooses **View on board**. The ordinary captain sees the shoal scow on a water leg of a real relief shipment. The quay barrow carries freight on land and receives the discharged parcel at a working freight pier. The same painted crate fits both beds. A returning carrier with the current delivery receipt sees it on the barrow. The default cutter still represents a captain without a current shipment or delivery. The other 18 models are private placement specimens. Their marks are available for item editing.

Each model uses one material, one mesh and ground-relative coordinates. The game draws the two working models from the same face recipes used by the exporter. No GLB request is required for ordinary packet play. Curated shelf GLBs remain developer-only and load on demand. Existing orders and pinned item definitions keep their IDs.

## Editable sources and restore

Original geometry, icon paths and vertex paint were authored for Crownreach. All rights reserved by the project owner. The editable sources are `art/fieldworks-04/models.mjs`, `world/landing-pieces.js`, `world/landing-marks.js` and `art/fieldworks-01/workshop.mjs`. The only dependency is Three.js 0.180.0 (MIT). From the restored source archive root, install its declared dependency and run `node art/fieldworks-04/models.mjs`. The command emits the original 20 GLBs, 20 SVGs and searchable manifest. No textures or external models are required.

The game-ready archive contains the manifest, the model/icon files and a searchable offline HTML index. The separate contact sheet is rendered directly from the exported GLBs. The desk and board captures are taken in Chromium with synthetic identities.

## Verification

Build with `node scripts/build-site-world.mjs`. Run `node tests/landing-freight.mjs` and `node tests/harbour-browser.mjs` for the shipment, roles, item editing and shelf checks. Run `node art/fieldworks-02/proof.mjs --landing` to regenerate the contact sheet. For a new backup directory use `python art/fieldworks-03/backup.py --landing DESTINATION`.

The freight test files a real relief order through the packaged Worker and reads it back. On a detached copy it calls the existing packet resolver for each booked leg. Two read-only browser projections exercise those results using the packaged board and assets. This isolates the freight rendering from the scheduler and leaves the stored order intact. The loaded and delivered captures come from cold views; the desktop test also follows consecutive projections into the delivery. The playtest used desktop and emulated phone input. Physical phones, live accounts and unaided icon recognition remain untested.

The 20 exported GLBs total 898,916 bytes and 15,404 triangles. Each uses one mesh. The loaded scow has 348 triangles and the loaded barrow has 416. The local Worker bundle measured 3,628,546 bytes, up 278,363 bytes from Fieldworks 03. The two new shared client art modules together are 7,741 bytes before compression. On the 1120 px desktop and 390 px emulated layouts the reduced-motion receipt view submitted zero extra frames over the 350 ms idle sample. These numbers describe the tested local build and views.

The matched deployment archive grew by 185,079 bytes. See `art/fieldworks-04/SCALE.md` in the source checkout for the browser paging measurements and the proposed isolated storage test.
