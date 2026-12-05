# Waybills

Fieldworks 22 adds 26 Overland Transport and Logistics model/icon pairs. Seven belong to Ochre March, six to Tern March, seven to Rainward Weald and six to White Reach. The category brings together the four original Fieldworks 04 pairs, Road and Relay's 20 and the 26 in this collection.

In the Harbour Register, select **Overland transport and logistics** to browse the complete collection. Enter a biome or model name to narrow it. Open a specimen to turn it on the land parcel. The game-ready archive also includes an offline searchable gallery that links directly to the original GLBs and SVGs.

## What the player sees

All 26 additions are developer-selectable models and item marks. One existing in-world example is the Fennec sling cart from Fieldworks 21. In the matched freight replay an inland pitch delivery sends a public load to Tamarisk, while the coastal route supplies the net loft. At Tide 10 the witness can select the inland cart. At Tide 11 the salt is in the pack shed. Only the carrier receives their payment receipt.

## Rebuild and inspect

The catalog manifest records editable files, stable IDs, rights, regional tags, dimensions, mesh budgets, player use and the SHA-256 hashes of each model and mark. The source archive includes the small subset of Three.js needed for an offline rebuild. Run the following from its extracted root.

```text
node art/fieldworks-22/models.mjs
```

From the full checkout, use the following commands after building the Worker. Desktop and phone layouts use local Chromium with synthetic identities.

```text
node scripts/build-site-world.mjs
node art/fieldworks-02/proof.mjs --waybills
node tests/pilotage-browser.mjs --waybills
node tests/buyers-quay-trade.mjs --road-train --waybills
node tests/buyers-quay-trade.mjs --scene-placement
node tests/catalog-media-roundtrip.mjs
```

## Results

Each new model renders in one draw, from 180 to 1,644 triangles. A combined sheet review caught two regional props doing the same job. A yoked buffalo team and a roadside axle jack replaced the redundant designs. Verify small marks on the separate sheet of all 50 category icons. Each of the 50 has a distinct alpha mask at both 24 and 32 px. At 390 px the first page fetched six thumbnails for 24 listed records. Desktop keyboard and emulated touch opened the trike, buffalo, jack, handline guide and older models. Human recognition and physical-phone performance remain unmeasured.

| Build | Normalized compressed bytes |
|---|---:|
| Public v18 baseline | 2,730,324 |
| Prior Fieldworks 21 checkpoint | 2,771,320 |
| Complete Fieldworks 22, previous grouping | 2,839,503 |
| Complete Fieldworks 22, new grouping | 2,800,044 |

The private codec can store the same type of geometry data beside its peers within a single bounded gzip page. Each original occupies at most three slices. Only layouts whose predicted savings cover their extra metadata are emitted. A read during an authorized original request validates the slice boundaries, decompresses a single page of at most 131,072 bytes and verifies the restored model digest. The earlier formats still decode.

This saved 39,459 bytes on identical assets. All 480 registered GLBs, 466 SVGs and 14 PNGs have distinct file digests. The compiled Worker returned all of them byte-for-byte for the developer fixture and denied access to all 960 private URLs for the ordinary fixture. In three paired local Windows Node starts, median module import time was 33.1 ms with the previous grouping and 32.6 ms with the new one. Each ordinary startup created zero decompression streams. Median elapsed private read was 0.97 ms versus 0.96 ms on 37 sampled originals per process. These small local timings do not predict hosted latency.

The local Worker is 6,070,132 bytes with SHA-256 `4ec3cb0e93e632fa2a53a87a6372f2a58eb06e99a693599e3ed7d532af46baf1`. The normalized tar.gz SHA-256 is `072c13d36c849d6816514b526482b857c2275fa8249c460dd173f1b6dc90615f`. All 13 payload files from the installed Sites 1.1.7 packager matched the local build byte-for-byte. Its tar metadata differs from the normalized project archive. See the accompanying package-results.json for the exact native file size and digest. The v18 fixture reopened through the candidate and back through v18 with the same revision, regional stock, sealed order and serialized world.

## Publication boundary

The native Sites guide specifies a Worker ES module at `dist/server/index.js`, the project hosting manifest and 128 MB of isolate memory. The guide and the native save/deploy tool contracts reviewed for this checkpoint state no numeric compressed Worker or archive allowance. Crownreach's 2,760,228-byte reference is a reproducible project measurement of a previous accepted package. Archive size, heap measurements in local Node and hosted isolate memory describe different things.

For a future authorized release, build from the reviewed source with the native helper on the existing Site, check the emitted files against the local candidate and retain the current audience and project configuration. First save the matching source HEAD and archive. Check the returned source SHA, archive byte count, digest and version ID. A saved version confirms ingestion only. Use its version ID for deployment. Inspect failure_message and the existing deployment status after an error or ambiguous return. Retain v18 as the known rollback and stop on an unexplained rejection. The local checkpoint performs none of these hosted operations.

The final candidate is 39,816 bytes above the normalized historical reference. Hold v18 pending an authorized native save and subsequent deployment check. For a local repeat, build the committed checkout, run the installed native helper's `package-site.mjs PROJECT_ABSOLUTE_PATH OUTPUT_ABSOLUTE_PATH` into ignored outputs, then run:

```text
python tests/fieldworks-package-size.py --base eed9c4e --rejoin-baseline --local-archive outputs/fieldworks-22/waybills.local-qa.tgz --native-archive outputs/fieldworks-22/waybills.native.tar.gz --report outputs/fieldworks-22/package-results.json
node tests/compact-catalog.mjs
node tests/private-page-profile.mjs --waybills
```

The local comparison command reports the signed margin and does not submit the archive. The existing release export still checks the historical threshold. The native helper's workflow-input and subprocess-output bounds apply to command data and logs. Neither specifies a maximum Worker archive size.
