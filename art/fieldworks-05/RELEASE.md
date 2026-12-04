# Fieldworks 05 release decision

The embedded edition is ready for owner review under the existing hosting configuration. Keep the R2 edition separate until an authorized hosted rehearsal can install objects, verify their hashes through the hosted application, activate a revision and roll the application back. This checkpoint used only synthetic local identities and disposable storage.

| Exact local output, bytes | Raw Worker | Normalized compressed archive |
|---|---:|---:|
| Fieldworks 04, d267e4e rebuilt | 3,628,558 | 1,740,095 |
| Fieldworks 05, shipping configuration | 4,050,184 | 2,029,716 |
| Fieldworks 05, isolated bucket prototype | 2,295,533 | 750,486 |

The embedded candidate grew by 421,626 raw bytes and 289,621 compressed bytes from the rebuilt baseline. Externalizing curated media reduced this candidate by 1,754,651 raw bytes and 1,279,230 compressed bytes (63.0%). The baseline as originally built in its checkout measured 3,628,546 and 1,740,086 bytes respectively; the table uses a fresh reconstruction from its tracked inputs. The normalized tar.gz uses the same 12 accompanying deployment files, gzip level 6 and file order for all three rows. The prototype row measures delivery code in this comparable envelope. It excludes its external media, separately installed fixture tables, backup ZIPs and hosted upload framing. The 144 objects stored separately totaled 4,696,811 bytes.

The standard Worker SHA-256 is `43c097edd8c21ec433ac99b215637d9d34b9780f4e547632b3e7b3606c4bedd4`. The prototype Worker SHA-256 is `90dda7326021de6f1963c236205efc6d6af2ab0d89abbbc2b48c1225b277731a`. Its media edition is `68ccb3e038ed6c30fa58b7951dd75b5a81f232dd8b8ad645a07f60508bc7aa66`. The prototype removes the binary download literals and standalone icon thumbnails. Public procedural freight geometry and item marks remain available to the game. The cold ordinary board loaded in 51 requests with zero catalog or GLB/PNG requests.

## Local proof

- The shipping Worker serves 72 developer-only models and their thumbnails. Programmatically importable developer specimens and previously activated item editions retain their existing storage and access rules.
- The separate workerd build uses the same authenticated catalog branch and site schema checks, then reads approved paths from an immutable edition in disposable D1 and R2. The local trusted loader tests the existing server-side developer gate before staging or activation. Validated files are written conditionally and read back against the manifest. Repeating a stage preserved the object's version.
- A fresh install denied draft media until activation. After cold restart the retained operator session loaded the prior edition in the actual editor. At 390 × 844 the first 24 cards requested 10 visible thumbnails, the next page reached 48 records, and selecting the sector light loaded one placement mesh. The unauthenticated and regular captain requests for originals returned 401 and 403 respectively. On the board the scow, barrow and beacon use procedural art without access to catalog originals.
- A pair of simultaneous activations produced one winner. A prior published edition retained its original bytes under the same logical path after an alternate edition was activated. The previous edition could be selected again and survived a cold restart. Removing a GLB yielded a 503 and left the actual 3D board operable. Corrupting a thumbnail produced an unavailable-art image with private, non-cacheable headers.
- Run `node tests/immutable-media/rehearse.mjs` and `node tests/pilotage-storage-browser.mjs` after building the normal Worker. The latter reproduces both sizes and the 144-object rehearsal. Readers pin a catalog edition per experimental build. Per-world selection of mutable media editions would need an explicit add-on to item edition metadata.

## Hosted boundary

Native Sites documents D1 for structured state, optional R2 for files, and a server-side bucket binding. Publishing applies declared schema migrations and uploads the Worker. Its storage guidance provides no automatic ingestion contract for these catalog files. The local fixture installs two additive prototype tables and an index outside the game schema. Its Miniflare operator helper is test apparatus with direct binding access. No hosted operator upload path, credentials, bucket, permissions or migration were created.

Before considering hosted object delivery, establish an authorized private ingestion method on an isolated Site, load and audit an edition, verify the normal-player denial and developer readback after a fresh login, and exercise cold rollback with old bytes retained. A successful hosted build alone cannot verify the bucket's contents. Keep the current embedded application and its D1 schema available as the independent rollback path. Real hosted limits, cost, latency and physical mobile performance remain unmeasured.
