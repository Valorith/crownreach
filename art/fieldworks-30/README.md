# Fieldworks 30 | Flora and Wildlife
The Harbour Register now carries 50 original model and icon pairs for four regional habitats. Open **Asset cabinet**, filter **Flora and wildlife**, then choose **Preview on board** for the selected specimen. The board uses actual model scale. The private offline gallery frames each specimen independently to show its shape.

| Region | New | Total | Examples from this edition |
|---|---:|---:|---|
| Tern March | 8 | 13 | Spearbill heron, mussel bed, rockpool sunstar, saltwind pine |
| Ochre March | 8 | 13 | Scimitar oryx, dung roller, sand morels, oasis date palm |
| Rainward Weald | 7 | 12 | Armoured pangolin, glasswing morpho, stiltroot mangrove, lagoon lily |
| White Reach | 7 | 12 | Ice-edge walrus, snowy owl, gravel-redd char, antler lichen |

The 30 new models use one draw each, with 324 to 2,854 triangles and a grounded, single-parcel footprint. The cabinet's existing preview parcel is shared by all regions. Selecting a specimen previews it privately. Population and habitat occupancy have no corresponding public simulation state, so ordinary play retains its current scenery.

## Reproduce

Using the checked-in dependency lock, regenerate both collections with their respective models.mjs files. The model builders and mark sources are listed in each manifest. Run these commands from the repository root.

```text
node art/fieldworks-29/models.mjs
node art/fieldworks-30/models.mjs
node art/fieldworks-02/proof.mjs --habitats
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --habitats
node tests/kingshollow-views.mjs --inspector
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
```

The 50 marks produced 50 distinct alpha masks at each of 24 and 32 pixels. Four regional models opened through the developer cabinet at 1180 px and 390 px. The heron at close zoom and mangrove at district zoom each registered a zero base-to-ground gap. All four footprint corners hit parcel 35. Adjacent exposed ground accepted mouse and emulated touch and retained its identity through the chart round trip. Separate Kingshollow passage tests kept all three passage samples exposed at close, district and world scales on desktop and narrow screens.

The compiled Worker reproduced 678 GLBs, 664 SVGs and 14 PNGs byte for byte. The ordinary fixture received denials for all 1,356 private media URLs. A v22 charter and its pending order, regional stock and serialized world survived candidate and rollback reads at the same revision. Native-format local archive: 13 files, 3,288,367 bytes. Worker: 7,149,686 bytes. The normalized comparison archive grew by 123,313 bytes over Fieldworks 29 and by 214,495 bytes over v22.

Browser checks used Chromium, synthetic identities and emulated touch. Field recognition by players, physical phones and hosted acceptance remain untested.
