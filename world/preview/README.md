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
