# Pearl Narrows private preview

## Play on Windows

Run `npm.cmd run world:preview -- --fixture-accounts` from the Crownreach checkout with Node 24. Open `http://127.0.0.1:4190`, select **Use a local test account**, then choose **Cairn captain** or **Lantern captain**. Found a kingdom, close the profile, and sign in as the same captain in any fresh browser profile on this computer. The chart opens directly on that captain’s saved kingdom and private briefing. Ctrl+C stops the local server.

The two opt-in personas use an in-process signed OIDC provider and a separate local D1 at `.crownreach/private-world-fixture-accounts/d1`. Their test email is identical. The regular Worker validates their server-owned sessions using the same verifier as the match game. The loopback gateway namespaces the fixture cookie so it cannot replace another port’s Crownreach session. Running the command without the flag disables the fixture and keeps the prior local database path. The release Worker contains no synthetic account endpoint.

## Account and charter recovery

The private Site owner gate controls entry. The verified Google account controls which charter the player can see. D1 associates a seat with a digest of the canonical account ID returned by the shared session verifier. The verifier derives new account IDs from the provider subject. Repeated founding from other devices resolves to the existing seat. A new sign-in issues a fresh session. Signing out revokes that session; a separate device can remain signed in.

Earlier preview saves contain a random browser credential with no Google binding. On the original profile, sign in to the intended account and select **Link this charter**. The register shows the kingdom and account display name before linking. This one-use operation keeps the existing seat, stores, orders and checkpoint. Other accounts cannot reuse the old proof. An account already holding a charter cannot replace it. Without the original cookie or an existing verified binding, a legacy charter stays unclaimed. The Node/SQLite pilot keeps its existing profile-based access.

For a local migration rehearsal, stop both preview processes and copy the earlier `.crownreach/private-world-preview/d1` directory into an **empty** `.crownreach/private-world-fixture-accounts/d1` while retaining the original. Use the same loopback browser profile and port to present the older cookie. Automated migration checks create and copy no personal saves; they start from a disposable original-schema database.

Founding, filing or revising orders, changing moorings, acknowledging a return, and settling a tide use the same world revision. A D1 batch guards all associated updates against that revision. Contending requests recompute against the latest state. The Worker runs the existing Pearl Narrows engine and stores each settled tide once. On the next visit, a request settles up to 24 missed tides from their original deadlines; a long absence can require another request. The Worker has no public tick route. The disposable rehearsal runs the same settlement transaction from an independent local timer.

## Cold restore with the browser closed

Run `npm.cmd run world:preview:rehearse -- --capture` from the checkout with Node 24 and installed Chrome or Edge. The script opens the private preview landing page at a loopback address, establishes a signed synthetic Cairn identity, founds Tideglass Mercantile and files for real rose salt through the 3D chart. The accelerated table starts on tide four. Its first cutoff allows time to enter the order, then it uses 15-second wall-clock tides. A real Google account, browser profile or hosted resource is unnecessary.

The source browser and HTTP gateway close. A consistent local D1 batch exports the sea, journal, charter bindings, return checkpoints and verified account aliases. Sessions and outstanding login requests are excluded. Restore checks the digest, origin and owner, rule version, tile ownership, stock provenance, charter seats and journal continuity, then imports the archive in one transaction into an empty, migrated database. The checksum detects corruption. Treat the archive and its provenance as trusted operator material. This small local snapshot protocol is scoped to the current four-region revision.

An independent Node timer opens the restored D1 store while the player gateway stays closed. It runs the first cutoff, misses the next two, then delivers the fourth cutoff twice concurrently. The simulation settles at the original deadlines and each callback can advance at most 24 tides. The harness tears down the timer, exports the paid world, restores that second snapshot into another empty database and replays both timestamps. Through the landing page and a fresh sign-in, the captain returns directly to the receiving port and its dated receipt. The second synthetic identity has no access to the first charter. The optional PNG is retained in `outputs/cold-homecoming/galehaven-receipt.png`. Temporary databases, archive, processes and profiles belong to the test and are removed on exit.

## Verify and package

- `npm.cmd run world:preview:test` checks the release access boundary and exercises concurrent filings, settlement, late founding and rejoin against a disposable D1 database. It compares serialized private views with the existing SQLite rules at the same tides.
- `npm.cmd run world:preview:browser -- --wall-clock` founds and recovers a charter through Chrome and the real-clock release Worker.
- `npm.cmd run world:preview:browser` runs both opening paths through separate desktop and phone-emulated profiles, twice replacing the workerd process and signing in again in blank contexts. Add `-- --capture-returns` to retain the desktop crown and mobile merchant briefings in `outputs/account-return/`.
- `npm.cmd run world:preview:browser -- --atlas` plays the blockade and the two-course relief decision through tide 52. The longer browser scenarios use a controllable clock supplied to a separate test entry. Tests remove their disposable D1 directories on exit.
- `npm.cmd run world:preview:build` writes the standalone ES-module Worker to `world/preview/dist/server/index.js` and the isolated Drizzle migration plus metadata to `world/preview/dist/.openai/drizzle/`. The release entry uses wall-clock time and the normal session verifier.

## Gate for an actual owner-private Site

The bundle has no Site project ID. Live proof requires authorization for its own owner-private Site, fresh `WORLD_DB`, `PREVIEW_ORIGIN` (exact HTTPS origin) and `PREVIEW_OWNER_ID` (that Site’s verified native owner ID). Google login separately requires preview-scoped `PREVIEW_GOOGLE_CLIENT_ID` and `PREVIEW_GOOGLE_CLIENT_SECRET` with the exact redirect URI `<PREVIEW_ORIGIN>/auth/google/callback`. The Worker reuses Crownreach’s authorization-code flow, state, PKCE, nonce, pinned issuer, and fixed same-origin return. The public game’s OAuth client and sessions are separate.

After explicit authorization, verify private ingress, the actual Google callback, logout, and same-subject recovery on the real HTTPS origin. A local signed provider checks application behavior; it cannot establish the real Google audience or hosted identity boundary. The public game's manifest and paused clock trial are separate targets.

## Multiplayer database isolation

Run `npm.cmd run world:preview:isolation` from the project root. It builds the multiplayer Worker locally, starts the private-world Worker and uses temporary Miniflare D1 bindings. The multiplayer fixture applies the three LF-normalized SQL migrations pinned to the archived public v6 source `92af7b6d`. A synthetic room has two verified test subjects, a historical account link and an active Great Soundings match with a sealed banking order. The independent four-region fixture has a merchant and a filed Ochre barge order.

The private Worker checks SQLite catalog names before opening the Google account adapter or the world ledger. Its clock, initializer, local migration runner, snapshot and restore paths check the same boundary. A mixed database fails even with all six expected world/account tables present. The admission check reads schema metadata. It does not inspect player rows to identify the database. Static game assets remain behind the existing owner gate and need no database read. An existing cookie-era world remains eligible for the local migration. The allowlist includes the D1 `_cf_METADATA` table and the documented local migration metadata; an unknown application table or view fails closed.

The test compares row and schema fingerprints before and after requests with two wrong targets: the v6 match database, and a dedicated world fixture deliberately combined with a copy of the synthetic v6 room. A cold multiplayer runtime reopens the original seat and sees its sealed order. The other seat still sees no plan. The fixture applies no changes outside its temporary directory. The existing `world:preview:rehearse` covers a separate failure mode: cold restores into empty D1, a local timer while browsers are closed, overlapping callbacks, replay and a fresh profile recovering the same verified subject.

### Outstanding hosted validation

1. Obtain authorization for a separate owner-private project, fresh D1 storage and preview-only sign-in settings. Record the provider's physical database/binding identity and compare it with the public multiplayer and paused clock-trial identities **before migration**. Stop if the provider cannot establish the target. The local schema check cannot distinguish two different dedicated world databases that have identical layouts.
2. On that new empty target, verify ownership, origin and read-only schema inventory. Apply only the private preview migrations and confirm the expected six application tables. Use the normal wall-clock Worker and explicitly select the four-region atlas. Do not enable fixture sign-in, a test clock or a loopback gateway on the host.
3. Verify actual private ingress and the real Google callback. Found a disposable preview charter, file freight and close the browser. From separately authorized private-preview storage, restore the fixture into an empty dedicated target and check the same-subject return from a fresh browser. Verify a distinct authorized subject has neither the charter nor its orders.
4. Separately authorize and bind a narrow unattended writer to that preview database. With all clients closed, observe one actual scheduled cutoff, one missed interval and a repeated callback. Check the original cutoffs, ordered journal, delivery and single payout after restart. Pause the proof schedule and retain its receipts. Hosting, scheduler identity and Google consent require their own evidence.

## Canonical two-captain campaign on local D1

From the checkout root, run `npm.cmd run world:preview:campaign -- --capture` for the repaired towpath or `npm.cmd run world:preview:campaign -- --sell` for the matched private timber sale. Each run starts its own loopback preview, two signed test accounts in independent Chrome profiles, and a fresh temporary D1. An existing Chrome or Edge installation is sufficient. Set `CHROME_PATH` for another Chromium executable. Only the optional repair captures persist, under `outputs/canonical-campaign/`.

The desktop crown uses keyboard controls. The 390 px merchant uses touch controls. Both file through the chart. At the selected missed cutoffs the harness closes both profiles and the HTTP gateway, starts a new local Worker emulator over the same D1 files, and races two calls to the preview's actual `advanceDue` adapter. A third call at the same cutoff must leave the stored revision and world identical. Fresh profiles sign in again, see the public outcome and get their own map receipt. The canonical chart has 120 coastal holdings and all four regions. The optional frontier stays outside this scenario.

Add `--signal` to either campaign branch to have the phone captain hoist a public tow signal from a held barge. A fresh desktop profile then locates it on the strategic map. The fixture compares the observer’s entire view before and after disclosure and checks that the signal falls when the raft is claimed. With `--signal --capture`, the repair run saves `outputs/canonical-campaign/reedbank-tow-signal.png`.

The fixture supplies timestamps to exercise several six-hour tides in one run. The calls exercise the local writer and storage boundary. Verification of a hosted scheduler, private ingress and real Google consent still requires the separate hosted checks above.
