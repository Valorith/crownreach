# Fieldworks 32 — Regional recovery yards

The 30 new miniatures complete the 50-pair **Weather, Disasters and Recovery** collection. In the Harbour Register, filter the asset cabinet by that collection and use **Preview on board**. Each pair includes editable geometry, a hand-drawn 24-unit icon, a stable ID and a grounded one-parcel model. The marks are available on item drafts. All 50 pieces are developer specimens. Ordinary players see the game's established weather and freight signals.

| Region | New | Total | Examples |
|---|---:|---:|---|
| Tern March | 8 | 13 | Paddle bailing wheel on trestles, upright rope dryer, seawall bag steps, spare shutter cradle |
| Ochre March | 7 | 12 | Shoring crib around an open well mouth, hanging clay drippers, broadfork and livestock fodder cage |
| Rainward Weald | 8 | 13 | Flood refuge landing with ladder, blanket wringer, baffled silt box, stone-filled woven hamper |
| White Reach | 7 | 12 | Rescue line reel, whiteout shelter with a dogleg entry, snow-block mould and standpipe jacket |

[New models and hashes](manifest.json) · [First 20 models](../fieldworks-31/manifest.json)

## Rebuild

From the repository root with the locked dependencies (Three.js 0.180.0):

```sh
node art/fieldworks-31/models.mjs
node art/fieldworks-32/models.mjs
node art/fieldworks-02/proof.mjs --recovery
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --recovery
node tests/buyers-quay-trade.mjs --scene-placement
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
```

The full shelf rendered through the game loader. The 50 models have different vertex positions. The 50 marks have different silhouettes at both inventory sizes. Four models went from keyboard or touch selection in the cabinet to the private preview parcel. Their base gap was zero and all four corners hit the parcel. A neighboring ground selection survived switching to the chart and back at both widths.

Ordinary-board tests covered Alder Downs, Cairn Roads, Fennec Pans, Kingfisher Bend, Blue Gate and Pearl Roads at normal, close and overview. At both 1120 and 390 CSS pixels the gate had zero intrusions among 660 samples, and the cottage roofs had zero obstructed samples among 168 camera sightlines. Browser evidence uses local Chrome and emulated touch. Human recognition and physical phone behavior remain unmeasured.

The packaged Worker served 728 GLBs, 714 SVGs and 14 PNGs byte for byte for the authorized developer fixture. All 1,456 private media requests returned 403 for an ordinary captain. Its normal 3D startup fetched zero catalog GLBs. Inspection sent no writes. A v23 fixture kept its private order, regional stock, world revision and serialized world when opened by the candidate and then v23 again.

The 13-file local Sites archive measured 3,391,135 bytes, SHA-256 `345ff9086b3728172301283d6a89bf8843fe4fbae04c68e5dcbeda43ffd15a3d`. The Worker measured 7,397,816 bytes. The normalized archive grew 103,532 bytes over v23 and 59,956 bytes over Fieldworks 31. Native service acceptance requires a separately authorized release.
