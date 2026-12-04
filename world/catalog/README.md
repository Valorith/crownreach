# The harbour register

## Developer register in the single-binding Worker

The default game exposes no editor. In a disposable copy of the v9 database, apply the optional schema in `world/catalog/optional-register.sql`, set `CROWNREACH_HARBOUR_REGISTER=enabled`, and set `CROWNREACH_DEVELOPER_SUBJECTS` to the explicitly authorized Google subjects. Both settings are server-only. A verified Google session whose subject matches may open **Harbour register** on the game masthead. Removing the flag or subject denies subsequent reads and writes. The old local pairing workflow below remains separate. Production configuration and migration require a separate release decision.

The cabinet searches 14 original miniatures by name, region and role. The mark picker searches 76 icons. Imported JSON marks accept 1–8 bounded polygon layers. Small JSON models accept up to 96 vertices and 128 triangles. Binary GLB import accepts one embedded buffer, a matte material, vertex pigments, and indexed static triangles. A file may use up to 16 parts, 8,000 triangles and 384 KiB. External references, scripts, skins, textures and animation are outside the profile. GLB files are stored by content digest with a 48-file limit. A version can be reviewed at authored scale through **Preview on board**. Only the operator sees that private specimen. Leaving the preview removes it. Gameplay build slots and freight effect bindings keep their existing model rules.

An imported version is immutable. Replacement produces a new version, and retirement removes it from new choices. Publication applies at first creation of a new world. Its copied edition holds the published items and just the artwork they reference. Active saves, cargo and orders keep their original edition. Drafts, retired unused art and operator grants are excluded. If the feature is enabled with absent register storage, reads that need the storage fail closed.

For the isolated packaged test run `node scripts/build-site-world.mjs`, `node tests/harbour-release.mjs`, `node tests/harbour-mesh.mjs` and `node tests/harbour-browser.mjs`. The browser harness uses synthetic signed Google claims, the Worker entry point and disposable SQLite. Its HTTP requests are intercepted in-process.

## Local paired register

Run `npm.cmd start -- --fixture-accounts --register=workshop`. Sign in at the printed loopback game URL with a local fixture captain. In that same browser open `/catalog/access`, press **Request access**, then approve that request number in the running terminal. **Open register after approval** opens the editor. A second signed-in profile can play and read the published edition under **Logbook → Goods and buildings**. Editing requires both a valid server-verified session and explicit terminal approval for that session.

Activation applies to the next new world. To play an edit, stop with Ctrl+C and relaunch with an unused name, for example `npm.cmd start -- --fixture-accounts --register=shipyard`. The local register lives in `.crownreach/unified-register/register.sqlite`; each named world's D1 store and session cookie are independent. Relaunch a previously used name to resume its original edition. Retirement reserves the stable ID and removes the offering from future editions. Captains already carrying the cargo or renovating the building can finish on their agreed terms. Adding `--temporary` makes the register and world disposable for that launch.

The ordinary local game and the packaged Worker have no register editor by default. The local paired register keeps its drafts and approvals in the loopback authoring process. Published definitions travel with the world edition.

Run `npm.cmd run test:register-world` for the authenticated browser and packaged Worker rehearsal. The older `npm.cmd run world:catalog` opens the standalone workshop described below.

## Standalone local workshop

Run `npm.cmd run world:catalog -- first-coast` in the Windows checkout. Open the loopback address printed in that terminal to play. Open its `/catalog/access` page in the browser you intend to administer. Select **Request access**, read the request number from your own tab, and type `approve <number>` into the running terminal. Follow **Open register after approval**. A reload of the chart also adds **Edit harbour register** inside the ledger’s **Goods and buildings** section for the approved browser.

Search by label, type or stable ID. Choose a maker’s mark, adjust the definition, and **Save draft**. **Activate draft** shows the scope and requires a second confirmation. A new ID starts unpublished. For structures, compare **Built** and **Upgrade** on a single tile at the same scale. Both previews are drawn from the actual board models. Goods show their cargo specimen or remain icon-only. The three shipped cargoes and two sites keep their authored models. Custom goods can use a library cargo model or an icon alone. A custom structure needs a real built model, a one-tile footprint and a different model for any upgrade. A red validation message leaves the stored definition untouched.

Type `stop` at the terminal. To play the activated edition, launch with a **new** name, for example `npm.cmd run world:catalog -- second-coast`. To resume the first world, use its original name and the same browser. New worlds pin a copy of all activated, circulating definitions at creation. Two captains on the same coast receive the same edition. Every launch revokes prior admin approval. One browser at a time can hold the local grant. Approve another browser or stop the process to revoke it. The request number only names a short-lived request; the server operator makes the grant. No password, OAuth client or browser-storage token is required for the editor. The playtest uses the existing HttpOnly same-site charter cookie under a separate name per world.

## Choose a maker’s mark

Open **Maker’s mark** to see the 18 original marks at their in-game scale, grouped into freight, materials and stores, and buildings and stages. Tab to a named button and press Enter to preview it on the definition. Save the draft and activate it to use that mark in a new coast. Existing published definitions and worlds keep their selected IDs. A fresh register uses the resin-and-drop mark for Rimepine pitch. For an existing register whose pitch still uses the barrel, select **Rimepine pitch** in the picker and activate that revision when wanted.

The marks identify more than saleable goods. The sailcloth roll illustrates a material, while the trestles and striped hall identify settled building stages. A mark alone creates neither inventory nor construction rights. The fixed stage marks follow the registered models; a captain can still recognize the floor and roof when an admin chooses another maker’s mark for the building. A historical mark the client cannot recognize displays a plain parcel tag alongside the saved item name. New drafts must use a registered mark.

## Saved IDs and effective fields

| Permanent definition | Existing gameplay/save representation | Effect in a catalog world |
|---|---|---|
| `salt` | Both Ochre supplier nodes name this good. A filed regional order stores region/source/course. On loading, cargo and the paid receipt store `good: salt`. The smokehouse attributes consumed lots separately. | The same label and icon appear at the stall, in personal cargo and in the edition ledger. An integer loading cost of 1–3 applies to quotes, eligibility, pickup, factor fallback and the credit/store split. Demand sets the sale price independently. |
| `pitch` | White Reach suppliers and winter cargo use `pitch`. The run records a source/course. The fishery records net work. | The item mark and unit identify freight at the winter station and in the ledger. Model reference is the laden sledge. Existing route fees and net yields are governed by the winter rules. |
| `raincord` | Loom orders store pattern, site and coil count. Dispatched cargo uses `good: raincord`. “Hawser” is a player-facing name for this product. | Rainward uses the shared mark and label at the station and in the ledger. Loads retain their real coil counts. The coil carrier is the registered transport specimen. |
| `granary` | Existing `build` orders name a tile. The housing record keeps tile, crown/parish kind, keeper and stock. | The estate shows the registered mark alongside the real building and its site-dependent quote. One tile. A new two-stage edition lets a linked parish near a packet rack fit an original sail mill. Older one-stage editions keep the granary. The granary rules set construction, refit, capacity and reach. |
| `reedbank-rack` | The `ward-build` order names tile 48 and level 1 or 2. The saved `uplandRack` determines actual floor and roof geometry. | A public work occupies one productive tile. Its stage previews use the actual tile’s triangles from each Reedbank mesh. Retirement removes legal construction from *new* lab worlds. Older worlds keep their placed works and power to complete orders. |

## Put a new good on the quay

Choose **New definition**, enter a permanent ID and display name, and pick a maker's mark. For example, use `juniper-cure`, **Juniper cure**, and the juniper sack. Select **Ochre curing freight**, choose **Rose Steps** or **Fennec Pans**, choose **Galehaven Smokehouse**, and set a ceiling of 2–5 credits. The pattern fits one load in the modeled salt sling. Save and activate the draft, then start a previously unused world name. Found a merchant charter, open **Regions → Ochre March**, and visit the chosen pan. Compare ridge and barge, review the quoted bid and loading cost, and confirm the booking.

In that edition the selected pan packs its normal finite stock as the registered cure. The other pan still packs ordinary salt. Each cargo occupies the captain's hold, pays the existing loading cost, and clears against the smokehouse's stock, rack capacity and purse. The displayed bid is current. Payment uses the arrival bid subject to the contract ceiling and the captain's remaining credit space. One delivered load supplies one fish-curing lot. At most one active curing contract can supply an edition. Retire it or activate a reference-only revision before offering another. A salt factor cannot substitute freight between pans selling different products.

Custom goods without this pattern remain reference entries. Existing placed buildings keep their authored rules. Inventory labels and unit names do not change cargo quantities.

## Put a new building on a parcel

In **New definition**, choose **Placeable structure**, enter a permanent ID and display name, then choose a mark. Select **Amber Dye Gardens · public rack** under **Construction site**. The editor fits the one-tile footprint and the required pair of original models. Save and activate the draft. A world created afterward can offer this pattern alongside the original Reedbank works.

To build from the map, deliver one load of curing freight to Galehaven. At the smokehouse choose **Visit Amber Dye Gardens**, then choose the plan to file. At the next tide a successful floor costs one store and one trade credit. After a second paid delivery, a captain with one store and two credits can roof the winning floor. Each stage adds one usable rack for all captains. These costs, prerequisites and capacity effects are fixed. Holding the estate gives no exclusive right to build or use the racks.

The register allows one alternate pattern for the parcel per edition. Bids stay private. The first legally settled floor fixes the plan for the tile, and a competing bidder keeps their resources. A future retirement removes the alternate from new editions. Existing worlds retain their stages, filed orders and upgrade rights. Choose **Reference only** for a structure that should appear solely in the edition ledger. Run `node world/catalog/browser.mjs --works` for the complete local rehearsal.

## Durability and boundaries

SQLite stores one working draft and at most one current published definition per stable ID. Saving requires the observed revision, and activation/retirement run in a write transaction. The game world stores its published edition in its own database, so it can resume without consulting a later draft or price. The register reserves retired IDs. There is no hard-delete operation. Retirement is available for catalog-only entries and Reedbank. The other four built-ins are required by existing routes or estate rules.

Only the explicit loopback launcher serves editor routes. Host and mutation origin checks, an HttpOnly charter session and a server-side terminal grant guard the editor, drafts and mutations. Player state contains the activated edition and the requesting captain’s private cargo. A new world name gets its own loopback charter cookie, so switching worlds preserves the prior captain. The bounded local register supports 96 permanent IDs. Files live under `.crownreach/catalog-lab/` with `register.sqlite` and separate `lab-<name>.sqlite` files. World and browser tests use disposable temporary directories. No migration or built-in fallback catalog is written to legacy saves.

## Verification

Run `npm.cmd run world:catalog:test` and `node world/catalog/browser.mjs`. The latter uses local Chrome or Edge and an injected test clock. It exercises explicit activation, stage specimens, server rejection of a duplicate upgrade model, two browser permissions, two historical editions, retirement, a real booked load, a cold return with cargo and a paid sale. Screenshots are written under `outputs/harbour-register/`. Server-side role management for a hosted editor would require a separately authorized identity and deployment design.

Run `node world/catalog/browser.mjs --freight` for the new-definition rehearsal. The captures are in `outputs/catalog-freight/`.
