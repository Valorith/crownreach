# Fieldworks 28 · Terrain and Landmarks

Open **landforms-gallery.html** in the private staging folder to see all 50 original model/icon pairs. It includes the rendered portraits and works offline. **terrain-shelf.png** shows the entire collection at a glance. This batch's editable and game-ready ZIPs contain the 30 additions. The Fieldworks 27 archives contain the first 20.

| Biome | Added | Finished shelf | Examples |
| --- | ---: | ---: | --- |
| Tern March | 8 | 13 | A tombolo linking two islets, a sea grotto with a recessed mouth, a wave-bored blowhole |
| Ochre March | 8 | 13 | A breached cinder cone, a star dune, a fan of deposited sediment |
| Rainward Weald | 7 | 12 | Travertine pools, an exposed root plate beside its hollow, a fork in a river |
| White Reach | 7 | 12 | Glacial drumlins, a stepped icefall, a lake in a kettle hollow |

The 30 additions are developer parcel specimens with selectable item marks. Each fits one parcel, is grounded, and uses one draw with 60–575 triangles. Kingshollow Pass remains the collection's ordinary-play example on H4.

## Kingshollow with the inspector open

At 1120 × 740, the close inspector overlaps part of the eastern rock shoulder. All three sampled ground points along the throat remained visible and picked the pass. At 390 × 844, the close inspector previously covered the near entrance. The narrow tile inspector now sits below the approach. All three points could be tapped, the neighboring tile could be selected separately at district distance, and the chart preserved its identity. The rock vertices and camera remain identical. All 14 footings met their seating tolerance. The paired image marks the sampled ground points on real screenshots at the same camera. Physical phone behavior and unaided player recognition remain unmeasured.

## Verification

From the checkout with the existing dependencies and Chrome, regenerate the additions with `node art/fieldworks-28/models.mjs` and build the shared game with `node scripts/build-site-world.mjs`. Then run:

```text
node tests/kingshollow-views.mjs --inspector
node tests/pilotage-browser.mjs --reliefs
node art/fieldworks-02/proof.mjs --reliefs
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
```

For the matched comparison, run the inspector probe with the additional `--audit` flag against the packaged Fieldworks 27 Worker first. Then run the normal probe against Fieldworks 28 and use `python art/fieldworks-28/comparison.py`. The packaged rollback rehearsal used v21 revision `173fce7` and a disposable saved charter with a private order.

The exact local native archive contains 13 files, totals 3,072,618 bytes compressed, and has SHA-256 `e3497a646e8d51debc1e159587c889cd4ce9d38ab2c20f02ace484956ca67c1b`. The raw Worker is 6,755,704 bytes. Native hosted acceptance remains untested for this candidate.
