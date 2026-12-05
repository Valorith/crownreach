# Buyers' Quay | Crownreach Fieldworks 12

Open `index.html` in the extracted game-ready archive to see and search this edition. Each model links to its GLB and its matching SVG. The companion sheet `commerce-marks.png` shows the full Commerce and Markets collection at 24 and 32 pixels. In the developer Harbour Register, choose **Commerce and markets**, search by name or region, and use **Preview on board**.

## Where to play

At Galehaven Smokehouse, find the copper bid fan in front of the fish rack. Each raised leaf represents one credit in the current standard salt bid. An empty plinth can show a posted bid of zero. Selecting it opens the buyer's existing inspector. Choose **Compare hauls** to review the supplier and route. The posted price can change during the journey. The delivery receipt belongs to the carrier and records the amount actually credited.

The model on the public quay and the editor specimen share their drawing. Its state comes from the public buyer projection and uses the existing stock mesh, without a private GLB fetch or an animation loop. The other 25 models are library specimens with selectable item marks.

## Source and restore

The editable-source archive includes both recipe and icon modules, the shared bid-fan drawing, the workshop exporter and the required licensed Three.js files. Run `node art/fieldworks-12/models.mjs` offline to regenerate the complete manifest, GLBs and icons. `baseline.json` identifies the 24 earlier Commerce assets at 037fd67 and records the original model and icon digests.

```text
node art/fieldworks-12/models.mjs
node scripts/build-site-world.mjs
node tests/buyers-quay-trade.mjs
node tests/pilotage-browser.mjs --buyers-quay
node tests/harbour-release.mjs
node tests/harbour-browser.mjs
node tests/compact-catalog.mjs
node tests/site-world-release.mjs
node art/fieldworks-02/proof.mjs --buyers-quay
python tests/fieldworks-package-size.py --base 037fd67 --gate-v12
python art/fieldworks-03/backup.py --buyers-quay <unused-destination>
```

## Local verification

The 26 GLBs total 913,780 bytes and 14,469 triangles. Each uses one grounded mesh (160 to 1,356 triangles). Chrome rendered all 26 with the game's loader. All 50 Commerce marks, including the previous 24, had distinct silhouettes at both 24 and 32 px. The narrow Register paged them 24, 24 and 2. Desktop keyboard and emulated touch opened the intended previews. A regular 3D session fetched zero private catalog GLBs.

Two synthetic captains booked Rose salt with a posted bid of 5. The barge arrived on tide 8 and earned 5 credits. The ridge cart arrived on tide 10 and earned 4. The public fan then showed the new bid of 2. Both private receipts and balances matched after two cold Worker restarts. An unrelated captain saw the public bid and neither receipt. The return view at 390 px showed the original sale, sale tide and current bid; its dismiss target cleared the caption. Inspection and view switches submitted zero orders. The bookings used the packaged Worker; the freight settlement used deterministic replay of the shipped cargo rules and one restore to disposable D1. These checks used Windows Chrome and emulated touch.

The normalized deployment archive measured 2,745,074 bytes (+159,830 from Fieldworks 11); the raw Worker measured 5,254,707 bytes (+257,154). Its SHA-256 is `498da8bee43097da16113a2782df4e52211c60d599bdea3eb4f1c069d9e7a6aa`. The archive has 15,154 bytes of room under the previously successful v12 reference. This historical comparison does not establish a hard hosting limit. The private catalog's 234 GLBs decoded byte-for-byte and all 11 corrupt-input fixtures were rejected. Live Google consent, hosted deployment and scheduling, and physical phone input remain untested for this candidate.
