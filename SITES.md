# ChatGPT Sites runtime

**Local artifact is available. Hosted play has an identity compatibility gate.** No Site has been registered, no hosted D1 database has been created, and no access policy or credential has been configured.

## Build and verify on Windows

```powershell
npm.cmd ci
npm.cmd run build:sites
npm.cmd run test:sites
```

The build bundles `worker/index.js`, the shared game and room rules, and the public atlas assets into **`dist/server/index.js`**. It checks the ES module's default `fetch` export, copies the source manifest to `dist/.openai/hosting.json` and packages migrations and Drizzle metadata under `dist/.openai/drizzle/`. The Worker uses Web APIs and the D1 binding. It does not start a listener or depend on a writable filesystem.

The source manifest declares `"d1": "DB"` and `"r2": null`. The project ID is intentionally absent because registration has not been authorized. Registration would supply the real ID. The source schema is `db/schema.js`. Run `npm.cmd run db:generate` after a schema change and review the new SQL and metadata. Schema migration is a separate deployment step. Request handlers never run DDL.

## Turn persistence

Each match is one bounded D1 row. Its revision, member seats, secret orders, deadlines, fog-filterable history and board form one atomic unit. The code is the row key. The server checks the authenticated captain's seat before returning a view, even when a client requests an unchanged revision.

A submission reads revision R, validates the requested season and plan, and calculates its candidate result using the same deterministic engine as Node. One SQL update commits both the order and any resulting season resolution with a `WHERE code = ? AND revision = R` condition. A competing writer reloads and revalidates. A sealed seat or stale season cannot advance the game a second time. Retries stop after eight competing revisions. A connection lost after a commit can recover the authoritative state by polling or rejoining.

Deadlines are absolute timestamps. An authorized request settles expired seasons before reading or acting. The 12-season limit bounds catch-up after inactivity. Two racing deadline requests use the same revision check. Expiry persists across Worker restarts. Without traffic the database remains idle until the next request. Active browsers poll at most once every three seconds on Sites. Hidden tabs and finished matches stop interval polling. Unchanged revisions return HTTP 204. Tables expire after seven days without an update. Room creation reclaims a bounded batch of expired rows and limits the live table count to 256.

## Hosted identity decision

Sites dispatch owns ChatGPT sign-in, sign-out, its cookies and callback. The Worker reads the stable, Site-scoped authenticated user ID from dispatch and binds seats to that ID. Public visitors can inspect the atlas. Protected operations require a signed-in Site identity. Only expose this Worker through Sites dispatch, which controls the identity headers. The frontend uses top-level anchors for platform sign-in and sign-out.

**Google remains required for real matches.** The documented Sites identity fields expose a Site user ID, email and optional display name. They do not establish a Google issuer and subject or the provider used to enter ChatGPT. The available Sites contract and tools do not document an approved Google account-linking flow. Matching email addresses cannot establish that link.

The Worker therefore checks a server-side link between the Site user ID and a unique verified Google subject before admitting a captain. An unlinked visitor receives a clear account-link message. There is no client enrollment endpoint, parallel OAuth callback, shared secret bypass or production playtest mode in the Worker. Local emulator tests insert synthetic links only into their own disposable database. **Real enrollment is pending a supported platform mechanism and authorization.**

The Windows server retains its separate Google authorization-code integration. A live Google client ID and secret would verify that runtime, but would not add a Google identity to Sites dispatch. If Sites confirms external account linking is unavailable, choosing between a platform-only account policy and a separately hosted Google-authenticated game service requires Robert's direction. The current build does not proxy identities, transfer sessions, or deploy a second service.

## Scope of verification

The integration suite uses the compiled artifact with Miniflare/workerd and local D1. It applies the packaged SQL, creates a full table, races writes and deadlines, restarts the isolate against the same D1 files, verifies fog, and resolves the match to a council verdict. It then opens the actual Worker-served game in isolated browser contexts and checks refresh/rejoin. A fixture simulates dispatch identity and verified account links. Hosted dispatch, production migrations, live Google consent and public-network performance remain unverified.

D1 operations follow the [Cloudflare D1 API](https://developers.cloudflare.com/d1/worker-api/d1-database/). Local verification uses [Miniflare’s D1 binding](https://developers.cloudflare.com/workers/testing/miniflare/storage/d1/).
