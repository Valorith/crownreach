# Fieldworks 16 · The Civic Assembly

Thirty original model/icon pairs complete the 50-pair Civic Services and Governance shelf. In the Harbour Register, choose **Civic Services and Governance** to see both editions or search **fieldworks-16** for this batch. The standalone **civic-gallery.html** opens offline and searches all 50 by name, stable ID or region. For individual GLBs and SVGs, extract **game-ready.zip** and open **index.html**.

| Region | New pairs | Examples |
|---|---:|---|
| Tern March | 8 | Quay bathing hoist, family meeting post, brigade pump wagon, salvage claim cage and the articles pennant |
| Rainward Weald | 7 | Raised flood refuge, relief quilt frame, treadle washstand and petition writing desk |
| White Reach | 8 | District midwife, roof fire sledge, charter moot house and clinic screening furniture |
| Ochre March | 7 | Canal allotment keeper, proclamation balcony, district relief kitchen and lane sweeper |

The batch has 10 structures, 12 props, five units and three vehicles. All 30 fit a single parcel, stand at ground level and load as one mesh each, with 16,372 triangles and 905,488 original GLB bytes combined. The manifest records editable recipes, icon sources, footprint, region, model and mark digests. The new public roadstead scene and the Register specimen share the same arch geometry. The other 29 additions are available to authorized developers for board preview and item-icon selection.

## Read the pennant at Alder Roads

A relief delivery can earn the delivering captain an offer at tile 68. On that tile the captain can see the fee and term and deliberately file the articles. The bare desk and mast stay unchanged for observers until ratification. Once the two-store fee settles, signed articles lie on the desk and a forked pennant marks three tides of pilotage for the charter holder. If the sponsor loses control of its station, the signed document stays visible and the flag is bound around its mast. At expiry the desk clears. The older relief-only coast has no articles arch.

In the packaged rehearsal, the delivery landed at Tide 7. Compared with passing on the same tide, the carrier spent two stores once at Tide 8. Both accounts rejoined and saw the same public signal. The unrelated captain could neither see the offer nor file it. A matched control showed the unsigned desk at Tide 8. A separate synthetic loss of the station's port retained the agreement and removed the licensed route. On the intact branch the desk cleared at Tide 11. Only the carrier's explicit filing submitted an order during the inspection checks.

The public model occupies one scene mesh with 320 triangles unsigned and 378 ratified. Only state changes replace it. The open pose was 152 CSS pixels wide at 1120 × 740 and 193 pixels at 390 × 844 in the matched close views. Desktop click and emulated touch both picked tile 68, and switching to the chart kept the same selection. The flag is visible from both faces, including in the offline gallery.

## Local verification

- Build the embedded Worker with `node scripts/build-site-world.mjs`.
- Run `node --test world/roadsteads.test.mjs tests/articles-pennant.test.mjs` and `node tests/buyers-quay-trade.mjs --articles` for matching agreements, expiry, sealed orders, loss of station and the two-captain browser replay.
- Run `node tests/pilotage-browser.mjs --assembly`. Each of the 50 civic GLBs and SVGs matched its registered digest. Each of the 50 marks produced a distinct silhouette at 24 and 32 pixels. The least covered 218 and 395 pixels respectively. Developer keyboard/touch selections opened the intended board specimens. Ordinary 3D startup fetched zero catalog meshes. Browsing produced zero order writes.
- Run `node tests/harbour-release.mjs`, `node tests/harbour-browser.mjs`, `node tests/site-world-release.mjs` and `node tests/compact-catalog.mjs` for account roles, item drafts, historical references and synthetic shared-world rejoin. The lossless pack restored all 334 registered GLBs and rejected 18 corrupt payloads.
- Run `python tests/fieldworks-package-size.py --base fda8edd --gate-v12` for the comparison to v15. Use `--base f090712 --rejoin-v14 --gate-v12` for a prior synthetic charter and sealed order read by the candidate and then by its old Worker again.
- Run `node art/fieldworks-16/models.mjs` to regenerate the 30 new models and icons, and `node art/fieldworks-02/proof.mjs --assembly` to render all 50 civic portraits. The private backup workflow includes a fresh offline extraction and rebuild, a separate art export, individual file checksums and the matched camera views.

## Release measurement

The raw Worker is **5,262,995 bytes**. The verified 13-member local deployment archive is **2,693,282 bytes**, up 138,605 from v15 and 66,946 below the project's previously demonstrated 2,760,228-byte envelope. Its SHA-256 is `0124267bcbc4503d95ed4bfa484b0bb345dd2bddf543f79817a5508a4c3707c8`. The existing project binding, migrations and embedded delivery format are unchanged. Production acceptance of this archive, real Google consent and physical-phone recognition remain untested.
