# Open Water Fleet release review

The local candidate uses the existing single D1 binding and embedded Worker configuration. The GitHub main revision observed during preparation was `a2fda09b68581ab39a8cd3b44412cd3bb00abb89`, an ancestor through the Fieldworks 03, 04 and 05 local checkpoints. The native target is the existing Crownreach project `appgprj_6b0ed47bcd8c8191993ac08da2e25c04`. The last reported public rollback is v10.

| Local package comparison | Fieldworks 05 | Fieldworks 06 | Increase |
|---|---:|---:|---:|
| Worker bytes | 4,050,184 | 4,567,828 | 517,644 |
| Normalized compressed deployment bytes | 2,029,716 | 2,386,768 | 357,052 |
| Curated GLBs | 72 | 96 | 24 |

The candidate Worker SHA-256 is `2117987bfc206da512580adceaf50e5cedbf41cae6727b4418e35e60cd554f2b`. Run `python tests/fieldworks-package-size.py --base ba3e8af` for the comparison. It uses the same 13 deployment files and compression settings. Restoring the prior release inputs with the dependencies in their usual paths reproduces its recorded SHA-256. The compressed figure is a local package measurement. The 24 raw GLBs total 1,486,636 bytes. Their combined 27,956 triangles range from 380 to 1,932 per model.

## What passed

- Local packaged Worker in Chrome at 1180 px and emulated 390 px. A synthetic developer could filter the fleets, download the original, select a mark, reload without saving, and use the keyboard or touch to preview a single ship afloat. An ordinary captain was denied originals and the register. The regional state was byte-identical after inspection.
- All 24 ships passed the board GLB reader and rendered through the reference GLTFLoader. All 24 small marks had distinct opaque silhouettes independent of color, at both 24 and 32 px. The smallest marks covered 165 and 305 pixels respectively. The common-angle sheet and gallery are renders of the exported models.
- A player filed one real Rose Steps **Well & barge** booking at tide 4 through the packaged Worker. A detached replay of the existing cargo resolver reached Sirocco Slip at tide 7, then sold at Galehaven for 5 credits at tide 8. The sealed stored order stayed unchanged during replay. WebGL submitted the 380-triangle loaded hull and 260-triangle empty hull in one draw each at 1120 px and 390 px. A tap on the visible hull at 390 px selected Sirocco Slip. The other captain saw neither sealed order nor loaded cargo. The cargo shortcut and purse have 8 CSS pixels of clearance at 360, 390 and 1120 px. Center taps and clicks opened Sirocco Slip and Harbour bearings respectively, with zero inspection writes. Both controls also passed keyboard activation on desktop.
- The cold ordinary board made 55 requests with zero private catalog originals or GLB/PNG requests. A separate 80-entry synthetic mobile sizing test fetched ten thumbnails on its first screen of 24 cards and observed zero offscreen source assignments during page jumps. The synthetic rows carry no fleet credit.
- Packaged shared session tests passed Google-only fixture login, two independent captains, 3D/chart continuity, rejoin, and isolation from legacy storage. Local workerd/D1 tests passed concurrent founding, private orders, optional-schema rejection and authorized mesh readback. The register tests retained earlier pinned editions after later activation, replacement and retirement.

## Owner release gates

Refresh upstream main and confirm ancestry before any fast-forward. Rebuild from the reviewed commit, run the release and D1 checks, and compare the Worker digest. Use the native Sites workflow to reconcile the same source with the current Crownreach project and verify the active rollback before publishing. The target remains `DB` with `r2: null`, the existing Google-only entry and verified developer subject gate. The detached media prototype stays under tests. This candidate adds no DB migration or grant.

After an authorized publication, verify the signed-out entry, an ordinary returning captain and their existing world in both views, denied access to a new catalog original, and a separately authorized developer opening the Register. Hosted acceptance, transfer size, live accounts, physical phone performance and unaided human recognition still require verification. Do not infer unattended timing from the cargo replay.
