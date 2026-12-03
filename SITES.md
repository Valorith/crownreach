# ChatGPT Sites runtime

The [public game](https://crownreach.rgagnier06.chatgpt.site) uses a Worker, D1 and the dedicated Crownreach Google Web client. Visitors can play solo immediately. Google is the only game account.

## Build and verify on Windows

```powershell
npm.cmd ci
npm.cmd run build:sites
npm.cmd run test:sites
```

The build bundles `worker/index.js`, the shared game and room rules, and the public atlas assets into **`dist/server/index.js`**. It checks the ES module's default `fetch` export, copies the source manifest to `dist/.openai/hosting.json` and packages migrations and Drizzle metadata under `dist/.openai/drizzle/`. The Worker uses Web APIs and the D1 binding. It does not start a listener or depend on a writable filesystem.

The source manifest tracks the private project ID, `DB` and an unused R2 binding. The source schema is `db/schema.js`. Run `npm.cmd run db:generate` after a schema change and review the new SQL and metadata. Schema migration is a separate deployment step. Request handlers never run DDL.

## Turn persistence

Each match is one bounded D1 row. Its revision, member seats, secret orders, deadlines, fog-filterable history and board form one atomic unit. The code is the row key. The server checks the authenticated captain's seat before returning a view, even when a client requests an unchanged revision.

A submission reads revision R, validates the requested season and plan, and calculates its candidate result using the same deterministic engine as Node. One SQL update commits both the order and any resulting season resolution with a `WHERE code = ? AND revision = R` condition. A competing writer reloads and revalidates. A sealed seat or stale season cannot advance the game a second time. Retries stop after eight competing revisions. A connection lost after a commit can recover the authoritative state by polling or rejoining.

Deadlines are absolute timestamps. An authorized request settles expired seasons before reading or acting. The chart’s season limit bounds catch-up after inactivity. Two racing deadline requests use the same revision check. Expiry persists across Worker restarts. Without traffic the database remains idle until the next request. Active browsers poll at most once every three seconds on Sites. Hidden tabs and finished matches stop interval polling. Unchanged revisions return HTTP 204. Tables expire after seven days without an update. Room creation reclaims a bounded batch of expired rows and limits guest and account tables to 256 live rooms each.

## Player accounts and practice

**Sign in with Google** starts the authorization-code flow. The Worker pins discovery to Google's issuer and uses a dedicated Web application with S256 PKCE, state, nonce and signed ID-token validation. The callback is exactly `https://crownreach.rgagnier06.chatgpt.site/auth/google/callback`. The three scopes are `openid email profile`. The callback and logout return to Crownreach; the app never accepts an external return URL. The Site's public access setting lets visitors reach the app without a platform account.

The Google subject identifies a captain. A verified v1 link allows the same subject to keep the captain's established seat ID, including old practice saves. Display names and email addresses are never used to claim a seat. Pre-upgrade saves with no verified Google binding stay unclaimed. The Worker ignores all platform identity headers. It stores only a digest of each seven-day session cookie in D1 and revokes the session on sign-out. The cookie is host-only, Secure, HttpOnly and SameSite=Lax. A one-use, ten-minute browser transaction protects sign-in; provider tokens are discarded after validation.

Guest practice issues a random ticket valid only for its own single-human practice room. Reopening the same browser restores it. **Chart tables** returns to the welcome screen and **Resume guest voyage** recalls the last guest table on that browser. Google captains can rejoin by table code from a different browser. Guest and account tables have independent capacity limits.

Keep the dedicated `GOOGLE_CLIENT_ID`, secret `GOOGLE_CLIENT_SECRET`, and exact `CROWNREACH_ORIGIN` in Sites runtime settings. Deploy a saved version after changing those settings. Preserve the public audience when shipping updates.

## Scope of verification

The integration suite uses the compiled artifact with Miniflare/workerd and local D1. It applies the packaged SQL, creates a full table, races writes and deadlines, restarts the isolate against the same D1 files, verifies fog, and resolves the match to a council verdict. It then opens the actual Worker-served game in isolated browser contexts and checks refresh/rejoin. The tests drive the actual Google callback implementation with signed tokens from a local fixture, two independent accounts, same-email separation, existing seat recovery, revoked and expired cookies, guest isolation and restart. Live release observations are recorded in QA.md.

D1 operations follow the [Cloudflare D1 API](https://developers.cloudflare.com/d1/worker-api/d1-database/). Local verification uses [Miniflare’s D1 binding](https://developers.cloudflare.com/workers/testing/miniflare/storage/d1/).


## Public four-region practice release

Public version 6 adds a device-saved solo practice chart at `/soundings/`. It uses the reviewed four-region coast, two autonomous NPC kingdoms and real one-minute tides. The browser stores a single charter in IndexedDB and advances due tides when the chart is open. Other devices and profiles have independent voyages. Returning in the same profile restores the charter and pending orders. The public Google multiplayer tables continue to use their existing Worker, sessions and D1 schema.

Sites source `92af7b6d7b622c63ddf5e587ef653d8b540f6aeb` was saved as `appgprj_6b0ed47bcd8c8191993ac08da2e25c04~appgver_ddbd5a5829cc8191857c23188f0150eb`. Deployment `appgdep_6b0f69354f448191be4aa1e372f20282` succeeded at runtime settings revision 5. Saved archive checksum (Sites) `sha256:2e61139eb073dcdda2858d4504084f555d03528fcb7f7f41d76dda4053b94b65`. Rollback is saved version 5, `appgprj_6b0ed47bcd8c8191993ac08da2e25c04~appgver_a1f803ea69b881918db21cc9c659c506`. Its source is `6451859b8ccbd6aeeef556ae8613df261736a575`. Both releases use the same three D1 migrations.

A hosted shared four-region world still requires isolated storage and recovery, player admission, and a verified unattended tide writer. The local two-human rehearsal stays a separate launch mode.

## Local release rehearsal at 52e33e5

**Public solo passed the local release gate. Private multiplayer still needs a separate hosted trial.** This rehearsal used headless Windows Chrome 158.0.8127.37, local workerd/D1 and disposable browser profiles. It made no requests to the public Site or Google.

| Gate | Result | Evidence |
| --- | --- | --- |
| Public packaging | Green | The nine-file package retained its existing Site ID, `DB` binding, three SQL migrations and migration metadata. Manifest and migration bytes matched the historical local build. The archive-built Worker matched the normal public build byte for byte. |
| First play | Green | A signed-out 1120 × 760 player founded a crown and landed on tile 9 at tide 5. A fresh 390 × 844 touch profile found all four regions, filed a Rose Steps barge order from the map and sold at Galehaven for five credits on tide 8. The package served the new coastal beds and ground wash. |
| Upgrade and rollback | Green for the exercised saves | An order filed in the historical solo build survived a full close and same-origin Worker swap, departed at tide 5, and paid five credits at tide 8. The older Worker reopened that state unchanged. It also reopened a candidate-born merchant and advanced to tide 9 with one paid delivery. Both directions used real IndexedDB and real game actions. |
| Public isolation | Green | Across the solo sessions, zero cookie credentials, remote browser requests, browser errors or mutating HTTP requests. Audit triggers counted zero inserts, updates or deletes across all five public D1 tables. Anonymous table creation was refused. Seven fixture, clock, state, order or debug paths returned 404 for both GET and POST. |
| Private artifact and identity | Green locally | Independent Worker and two world migrations, with no Site project manifest. Owner, HTTPS origin and Google session checks run before play. A signed fixture identity founded a crown in a separate four-region `WORLD_DB`; wrong owner/origin, missing session, unconfigured Google and cross-origin mutation were rejected. The build exports only `fetch` and exposes no fixture login, restore or clock endpoint. |
| Private storage and recovery | Green locally | All 10 public integration, private isolation and preview tests passed. A returning fixture identity recovered its seat while the second identity had no charter or private cargo. Overlapping delayed calls applied 3 + 0 tides, then 0 + 0 after restoring the paid snapshot. One payment and one cooperage survived. Seven invalid or occupied restores failed safely. |
| Hosted release and private clock | Red / unverified | The historical comparison used local source `ae5efea`. The native v6 source archive was not available in this checkout. Before an authorized public release, verify the recorded v6 rollback target, active settings and real Google consent on the intended origin. A private shared world additionally needs its own owner-private origin, dedicated D1, verified identity configuration, hosted restore and independently authorized scheduled writer. The callback here was a local child process. A physical phone remains untested. |

From this checkout with Node 24, Git, the locked dependencies and installed Chrome (or set `CHROME_PATH`):

```powershell
node tests/local-release.mjs 52e33e5
npm.cmd run test:sites
npm.cmd run world:preview:isolation
npm.cmd run world:preview:test
npm.cmd run world:preview:rehearse
```

The first command builds from immutable revisions, applies packaged migrations, swaps Workers on one loopback origin and removes its temporary profiles, databases and archives. It uses a browser-controlled date to exercise ordinary one-minute solo tides. It retains two direct screenshots under `outputs/release-rehearsal`: `desktop-coast.png` shows Hearth Quay after the landing and `phone-first-sale.png` shows the merchant's receipt.

The normal build commands are `npm.cmd run build:sites` and `npm.cmd run world:preview:build`. On this checkout their Worker hashes matched the copies exercised by the rehearsal:

| Worker | Bytes | SHA-256 |
| --- | ---: | --- |
| Public, `dist/server/index.js` | 1,629,890 | `e97feb23e29d5af05e097818a7674fc9040d1adcc7ff3df4084b07733841bf6e` |
| Private, `world/preview/dist/server/index.js` | 1,406,258 | `30eeb527baa7620d63c5e9578d385cd2f74e20d6211352f4531484f7323beca5` |

For a future public candidate the rollback target is **saved v6** (`appgver_ddbd5a5829cc8191857c23188f0150eb`), with its recorded archive checksum and settings revision 5 above. For the private trial, the tested recovery inputs are a scoped snapshot and an empty dedicated database. Local fixtures provide no hosted deployment ID, snapshot or schedule authorization.

## Unified root candidate (local release rehearsal)

Run `npm.cmd run test:unified-package` with local Chrome, OpenSSL and the installed dependencies. The test launches a loopback HTTPS fixture, a synthetic Google issuer and disposable workerd/D1. It builds the ordinary table release and the candidate; the same two browser profiles and databases survive the switch. The candidate server is in `.crownreach/unified-release/dist/server/index.js`. Its companion world migrations are outside the legacy migration directory.

- **Locally passed** — signed-out landing, three code-flow callbacks, direct authenticated return to /, logout revocation and re-entry, legacy room and browser-only solo save retained. Two captains switched between 3D and chart at one revision, filed concurrent private orders and reopened the ferry once. Cold reads agreed after two overdue tides. Missing, aliased and swapped database bindings failed closed.
- **Hosted gate** — confirm the platform supports an independently provisioned WORLD_DB alongside the existing table/session DB. The documented Sites manifest provides one D1 binding. Do not apply the separate world migrations to the table database. Before any release, back up both stores, verify roles and restore on isolated storage, and retain v7 as the application rollback.
- **Still requires authorized live verification** — actual Google consent, callback, logout and independent rejoin on the real origin; static assets and readback against correctly bound hosted data. The package advances due tides on authenticated visits. Unattended scheduling is unverified. No writer route is included.

### Storage contract review, 2026-12-03

The current Sites skill, “Hosting manifest” and “Storage / Bindings,” describes a named D1 binding for structured data and an R2 binding for files. The Crownreach manifest names `DB` and has no R2 binding. The reference provides no multi-D1 declaration or procedure for assigning another isolated D1 database to this same Site. This is a documentation limit, not proof that the platform can never support it. R2 lacks the SQL and transactional interface used by this adapter. Separate table names in one database would share the same access boundary and fail the current schema checks.

The candidate therefore remains local. The next release gate is a supported per-Site declaration and migration procedure for independently bound legacy `DB` and world `WORLD_DB`, followed by authorized verification against disposable hosted storage. Sites applies hosted migrations before Worker upload, so rolling back the Worker alone cannot undo schema changes. This review used the installed official reference and the checked-in manifest. It required no hosted database inspection or changes.

### Decision for the public home and legacy matches

**Hold the shared-world release on the existing origin.** Keep its Google callback, host-only session and legacy match store together. The supported native manifest documents one logical D1 name. Two physically distinct databases pass the local Worker rehearsal. A supported way to provision and migrate the second database on that same Site is still unconfirmed.

| Option | Confirmed by the Sites contract or local source | Consequence and decision |
| --- | --- | --- |
| Existing public Site with its documented D1 | Sites provisions the named database. The current manifest binds `DB`, which owns legacy rooms and Google sessions. | An alias would grant the world access to that same database. The package rejects it. One named binding cannot establish the tested isolation by itself. |
| Separate private Sites test project | New Sites default to owner-private. A project can declare a D1 binding and package a Worker. Native visitor IDs are scoped per Site. Service access grants no visitor identity. | Best next **staging** choice if separately authorized. Use a fresh world database and disposable fixtures to prove restore and isolation first. A new origin alone does not carry the public home's host-only Google session or deliver the unified public entry. |
| Separate world backend behind the existing home | Sites documents HTTP access from Workers. Crownreach already verifies a Google account at the public origin. | A possible **production design**, subject to review. Keep browser traffic same-origin and the session cookie at the home. The home would need a supported authenticated server-to-server channel conveying a narrowly scoped player identity; the world service would own only world storage. Prove authorization, revocation, outage recovery and latency on disposable infrastructure. No such integration or credential is present in this candidate. |
| Add namespaced tables to the existing D1 | Additive schema migrations are documented. Both current migration sets define `account_links`, `login_requests` and `sessions` plus overlapping index names. Both storage guards check complete schema roles. | Prefixing world tables alone leaves one Worker binding able to read or write both datasets. This would require a new security design, new forward-only migrations and compatible guards. Restoring the whole database could roll back intervening match/session writes. A Worker rollback cannot reverse an applied schema change. Reject for this release. |

For the preferred same-Site topology, request platform confirmation of **both** independent binding declarations and per-database migration targeting. If supported, rehearse restore and version rollback on disposable stores before proposing a live release. If unavailable, seek design approval for the separate backend. Neither a private trial nor a prefix-only migration satisfies the current production gate.

Sources reviewed read-only: installed Sites skill, “Hosting manifest” and “Capabilities”; `references/storage.md` (“Bindings” and “Schema Changes”); `references/identity-and-secrets.md` (“Request Identity” and “Service Access”). The session and schema findings are from `worker/google.js`, `world/preview/storage-boundary.mjs` and both checked-in migration directories.
