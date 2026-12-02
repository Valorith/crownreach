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
