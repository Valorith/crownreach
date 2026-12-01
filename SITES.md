# ChatGPT Sites runtime

Crownreach runs as an owner-private Worker with the `DB` D1 binding. The registered origin is [Crownreach](https://crownreach.rgagnier06.chatgpt.site). The owner can play solo with the native Sites account. Human tables also require a verified Google account link.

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

Deadlines are absolute timestamps. An authorized request settles expired seasons before reading or acting. The chart’s season limit bounds catch-up after inactivity. Two racing deadline requests use the same revision check. Expiry persists across Worker restarts. Without traffic the database remains idle until the next request. Active browsers poll at most once every three seconds on Sites. Hidden tabs and finished matches stop interval polling. Unchanged revisions return HTTP 204. Tables expire after seven days without an update. Room creation reclaims a bounded batch of expired rows and limits the live table count to 256.

## Hosted identity decision

Sites dispatch owns ChatGPT sign-in, sign-out, its cookies and callback. The Worker reads the stable, Site-scoped authenticated user ID from dispatch and binds seats to that ID. The owner-private sharing policy controls entry to the atlas. Protected operations require a signed-in Site identity. Only expose this Worker through Sites dispatch, which controls the identity headers. The frontend uses top-level anchors for platform sign-in and sign-out.

### Google account linking for human tables

Use a dedicated **Web application** client in Google Auth Platform. Brand it Crownreach, configure the intended consent audience, and enable `openid email profile`. If the consent app is in Testing, include the intended Google account as a test user. Set the authorized redirect URI to `https://crownreach.rgagnier06.chatgpt.site/auth/google/callback`. This server-side redirect flow does not require an authorized JavaScript origin. The Site origin is `https://crownreach.rgagnier06.chatgpt.site`.

Set `CROWNREACH_ORIGIN` to that origin on the Site. Provision `GOOGLE_CLIENT_ID` and the secret `GOOGLE_CLIENT_SECRET` through the Sites runtime settings and deploy with that environment revision. Neither value belongs in source. The welcome screen offers **Link Google account** when all three settings match. Solo play uses the native Site session before or after linking. Owner-only sharing still controls who can visit.

The Worker stores a ten-minute authorization request in D1, bound to the Site-scoped account ID and a Secure, HttpOnly, SameSite=Lax browser cookie. The callback consumes the request once. `openid-client` verifies state, S256 PKCE, nonce, issuer, audience and ID token signature. A verified Google subject can bind to one Site user; a second sign-in cannot replace either side of a link. The Worker discards provider tokens. Sites owns the sign-in session and sign-out. The game uses the stable Site user ID for seats and private saves. Display names and email addresses never authenticate a link.

## Scope of verification

The integration suite uses the compiled artifact with Miniflare/workerd and local D1. It applies the packaged SQL, creates a full table, races writes and deadlines, restarts the isolate against the same D1 files, verifies fog, and resolves the match to a council verdict. It then opens the actual Worker-served game in isolated browser contexts and checks refresh/rejoin. The tests exercise solo through a simulated unlinked Site identity, account linking with a signed OIDC provider fixture, conflicting subjects, callback replay and distinct human seats. A live Google consent test requires the dedicated Google client.

D1 operations follow the [Cloudflare D1 API](https://developers.cloudflare.com/d1/worker-api/d1-database/). Local verification uses [Miniflare’s D1 binding](https://developers.cloudflare.com/workers/testing/miniflare/storage/d1/).
