# Road and Relay

Twenty original Overland Transport and Logistics miniatures, five from each playable biome, bring the category to 24 of its first 50 pairs. All 20 have original inventory-size marks and searchable Harbour Register parcel previews. The Fennec sling cart is the new ordinary-play specimen. The other 19 are available for developer selection.

| Region | Transport and transfer work |
|---|---|
| Ochre March | A single slung salt load, a jar camel, a water bowser, a saddle rest and a windcatcher relay |
| Tern March | A covered post chaise, a barrel cradle, a milepost messenger, a quay ramp and a parcel arcade |
| Rainward Weald | A hammock litter, a letter porter, a gorge transfer chair, a pack ass and an elevated staging halt |
| White Reach | A ski courier, a dog-drawn mail sled, a road roller, a stove-cabin sleigh and a raised trail cache |

## The cart on the board

Use a pack shed at Tamarisk and send Cairnwick pitch inland to Fennec Pans. A successful inland lining can release one public salt lot when the existing rules allow the cart to travel. The renderer uses the saved public cart due field. The coastal cutter sends pitch to the net loft and leaves the transfer lane empty. In the matched replay, the carrier received two credits inland or one on the coast. At Tide 10 an unrelated captain could pick the cart in the inland branch. At Tide 11 the pack shed held the salt and the cart disappeared. Reopening the same local D1 world preserved the private receipt and public stock.

The game and catalog parcel share the cart geometry. The narrow wooden shafts, slung sack, carter and open wheels stay separate from the receiving skid. The two wheel ruts follow the rendered ground. Downward rays at two wheel treads and two boots measured 0.0036 to 0.0059 board units of clearance in the resting pose. In the test, the entire cart fit the 390-pixel portrait view and tapping the sack selected the dray. The 3D inspector and 2D chart both resolved to Tamarisk. Close and district captures use matched cameras within each viewport. The overview captures show the wider context.

## Sources and verification

The collection manifest records stable IDs, regional tags, purpose, footprint, original source, mesh statistics, icon and model SHA-256. Each miniature uses one draw and 120 to 1,496 triangles. All 20 had distinct monochrome alpha masks at both 24 and 32 pixels. Machine raster checks and Chromium touch emulation leave human recognition and physical phone performance unverified.

From the source tree with the project's dependencies installed, run:

```text
node art/fieldworks-21/models.mjs
node scripts/build-site-world.mjs
node art/fieldworks-02/proof.mjs --road-train
node tests/pilotage-browser.mjs --road-train
node tests/buyers-quay-trade.mjs --road-train
node tests/catalog-media-roundtrip.mjs
python tests/fieldworks-package-size.py --base eed9c4e
```

The game rehearsal files the actual orders through the packaged Worker, then replays the regional settlement function at numbered tides in disposable D1. The public cart, shed, coastal control, private receipts and cold rejoin were checked with three synthetic captains. No scheduler or live account was involved. The packaged-media test compared 454 GLBs, 440 SVGs and 14 PNGs with the originals and checked ordinary-player denial on all 908 private media URLs.

The final normalized local package measures 2,771,320 bytes, up 40,996 from v18. That exceeds the project's previously demonstrated 2,760,228-byte release envelope by 11,092 bytes. Hosted acceptance is untested. The editable archive contains the source needed to regenerate the marks, models and manifest offline. Extract the game-ready archive and open `index.html` for the searchable gallery and individual files.
