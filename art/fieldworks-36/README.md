# Crownreach castle yard

Fieldworks 36 completes Land Military and Fortifications. The Harbour Register holds four historical pieces from Fieldworks 03, twenty from Fieldworks 35 and twenty-six from this batch. Choose **Land military and fortifications** in the developer register to browse all fifty. Search **fieldworks-36** for the new shelf.

| Region | New | Examples |
|---|---:|---|
| Tern March | 7 | Whale-tail belfry, canvas bell pavilion, sandglass, pennon pattern master |
| Ochre March | 6 | Sandstone lion seat, carpet-roll pyramid, crescent-canopied litter |
| Rainward Weald | 7 | Moth-wing awning, mushroom-cap doorkeeper, lotus screen, turtle-shell tent |
| White Reach | 6 | Aurora pennon arch, puffin camp cook, felt crest block, sleeping seal doorstop |

These are fictional ceremonial and camp miniatures. The developer can inspect their models and select their marks. Placement previews use the existing private specimen parcel. The collection introduces no combat action, public holding or inventory grant. The ordinary game continues to use its existing state-backed public art. Access to a protected original and the ability to see an item mark are separate permissions.

## Portfolio audit

[Machine-readable counts by primary category](portfolio.json) and [audit program](portfolio.mjs). The audit reads all 36 manifests and the actual item mark registry. It checks old models against the pre-expansion commit, compares the paired assets' digests against v25, checks unique model IDs, GLB digests and icon references, and uses the existing Naval credit rule.

* The pre-expansion commit `a2fda09` had 14 model IDs and 76 mark IDs. Its 14 original GLBs still match byte-for-byte. Six legacy models name an existing mark and eight have no explicit mark ID. Each has a separate PNG register thumbnail.
* Fieldworks 03–36 added 810 primary-category pairs. Fourteen categories have 50 pairs each. Naval and Harbors has 110, of which 96 fill the planned fleet and harbor slots. The 14 additional harbor entries remain in the register. Total credited against the plan is 796.
* Combined inventory is 824 unique model IDs and 886 registered icon IDs. The model manifests reference 816 distinct icon IDs. The other 70 serve as available inventory or interface marks. Future uploaded drafts and procedural world scenery are outside this audit.
* v25 already had 778 of the 824 models. The final two local batches add 46. Counts describe the curated library. Only selected public assets across earlier packs are wired to ordinary gameplay.

## Local verification

Run from the repository root with the project's installed dependencies:

```sh
node art/fieldworks-36/models.mjs
node art/fieldworks-02/proof.mjs --castleyard
node art/fieldworks-36/portfolio.mjs
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --castleyard
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
node tests/buyers-quay-trade.mjs --scene-placement
```

All 50 models loaded and all 50 icon shape masks were distinct at each of 24 and 32 CSS pixels. The new belfry, lion seat, moth canopy and pennon arch were checked on the parcel at 1,180 and 390 px. All eight model bases measured zero gap. All four footprint corners hit the intended parcel in every check. The ground and chart agreed on the adjacent selection on desktop (tile 0) and emulated touch (tile 52). Inspection generated zero writes. At district zoom a canopy or arch remains visible while small fittings are easier to distinguish in the close view.

Close and overview checks covered six existing ordinary-board sites in four regions. The Alder gate had zero intrusions in 660 geometry samples at each width. The eight Cairn cottage roof faces had zero obstructed samples among 168 per width. The tests exercised Chrome and touch emulation. Human icon recognition, physical hardware and native hosted acceptance were outside this run.

The local Worker returned the exact 824 original GLBs, 810 SVG marks and 14 PNG thumbnails to the developer fixture. The ordinary fixture was denied all 1,648 protected URLs and loaded zero catalog GLBs on entry. A stored synthetic v25 charter and private order survived the candidate and a rollback to v25 with the same revision, stock and serialized world.

The native-format local archive has 13 files, 3,606,358 bytes and SHA-256 `8fc2af9ccc22a2b99e2f231a50ee5f23dd00e5602d5529acdb31fae58044ec2b`. The Worker is 7,899,069 bytes. Compressing v25 and this candidate with the same comparison packer measures an increase of 97,774 bytes.
