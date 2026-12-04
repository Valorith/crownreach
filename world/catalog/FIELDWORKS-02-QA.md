# Fieldworks 02 and the Harbour Register

Local release input is the v9 game line at af950e3 with the original Fieldworks 01 library at ecd741b. All identities and database contents in the rehearsal were synthetic.

| Check | Observed result |
| --- | --- |
| Exact single-binding Worker | The normal game passed both desktop and mobile first-charter → salt quote → deliberate booking → reload → 2D/3D receipt tests. The original workerd/D1 test passed simultaneous founding and private orders. |
| Permissions | Signed out received 401. A normal signed-in captain received 403 for the editor, administrative JS, item data, file and write operations. Two identities sharing the fixture display name remained separate. Flag off returned 404. Missing optional storage returned 503. |
| Real editor to player | In Chrome 158 the developer imported a new mark, found it by keyboard, changed salt’s displayed name and loading cost from 2 to 3, saved a draft and explicitly activated it. A second captain used touch emulation at 390 × 844 to open Rose Steps and saw the pinned mark and label. Replacing and retiring the mark preserved the first edition after reload. |
| Persistence and constraints | After closing and reopening file-backed SQLite, both synthetic sessions retained their roles. Immutable versions and exact GLB bytes survived retirement. Two versions of identical content stored one blob. A stale revision, invalid structure, invalid cost, retired mark on a new item, oversized import and malformed geometry were rejected. Local workerd/D1 independently round-tripped the GLB bytes through the authorized origin. The existing 13 register tests passed. |
| Artwork | 76 distinct raster outputs at each of 24 and 32 CSS pixels. All 14 portable GLBs imported through Three.js and the restricted workshop reader. The six new meshes cost one primitive each and 582–1,584 triangles. The quay ward retained its vertex colors, Y-up origin and unit scale in the editor parcel print and on the actual map. Its private preview drew zero additional frames over a 600 ms reduced-motion idle sample. |
| Portable backup | The full archive has an offline index, two model plates, individual thumbnails, SVGs, GLBs, source, mappings and per-member checksums. The split exports contain six newly authored GLBs and 76 registry SVGs. The source package can sit alongside the verified first-edition backup. Run `python scripts/fieldworks-drive.py` after packing to generate the split archives and Drive-handoff.json. |

Local captures are in `outputs/harbour-register-02`. The combined archive, mark sheet and backup handoff are in `outputs/crownreach-art-02`. The second model plate is `art/fieldworks-02/fieldworks-02.png`.

These tests cover Chrome desktop and a narrow emulated touch viewport. Physical touch hardware, hosted Google consent, live operator configuration and production D1 were outside the rehearsal. Model import is a bounded static, matte, indexed GLB profile. The new assets are library art and private specimens. New public units or construction require an explicit game binding.
