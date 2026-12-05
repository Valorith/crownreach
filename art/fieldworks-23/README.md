# Watercourses

Fieldworks 23 adds twenty original civil engineering and waterworks models with matching item marks. Five belong to each biome. The Harbour Register's **Civil engineering and waterworks** filter also includes the earlier brick arch culvert and bucket chain lift. Search by regional name or individual asset ID. The individual GLBs use a single vertex-painted mesh with a ground origin.

At Tamarisk Well, the public cistern's cork collar has a forked copper sight around its existing sounding rod. The game draws it with the impounded brine while the public works hold a reserve. When the reserve is released, the brine and collar disappear together. The land specimen uses the same triangular faces. The other nineteen forms can be inspected in the developer register and selected as item marks. None introduces a construction rule.

## Inspect the backup

Open `watercourses-gallery.html` in a browser to see and search all twenty models offline. `waterworks-marks.png` shows the marks at 24 and 32 pixels. Open `tamarisk-comparison.html` beside its four screenshots for matched desktop and portrait views. The two tide-14 branches use the same local opening. In one branch no one draws the reserve, while two Fennec bookings in the other leave the cistern empty after it releases the salt lot. These are ordinary-player views after the local Worker restarts.

The game-ready ZIP contains the GLBs, SVGs, SHA-256 manifest and an offline gallery with links to each export. Extract the editable-source ZIP and run `node art/fieldworks-23/models.mjs` with Node 24 for a byte-exact offline rebuild. The manifest lists the original source modules and the project owner's rights. The included Three.js subset retains its own license.

## Local verification

Run these from the full project after installing its locked dependencies.

```text
node art/fieldworks-23/models.mjs
node scripts/build-site-world.mjs
node art/fieldworks-02/proof.mjs --waterworks
node tests/pilotage-browser.mjs --waterworks
node tests/buyers-quay-trade.mjs --waterworks
node tests/catalog-media-roundtrip.mjs
node --test world/regional-trade.test.mjs
```

The fixture checks a private pending build, same-camera public reserve states, selection from the 3D scene on desktop and at 390 CSS pixels, and the corresponding chart place. The archive comparison reopens a v19 synthetic save with the candidate and v19 again. The accompanying package report identifies the locally built Worker and native tarball. Hosted acceptance and physical-phone or human-recognition tests remain open.
