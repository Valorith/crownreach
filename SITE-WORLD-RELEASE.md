# Crownreach unified Site release candidate

This branch targets the existing public Crownreach Site at `https://crownreach.rgagnier06.chatgpt.site`. Its entry point is `worker/site-world.js`. Use the explicit `npm run build:site-world` command. The older `build:sites` command builds the legacy application.

## Build and local proof

Use Node 24 (verified with 24.22.1) and the locked dependencies. From the checkout:

```powershell
npm.cmd run build:site-world
npm.cmd run test:site-world
node tests/site-world-browser.mjs --rehearse
```

The optional sole argument to `node tests/site-world-release.mjs` is the archived v7 Worker path. The test verifies its SHA-256 before exercising rollback on synthetic data. The D1 test uses local workerd and Miniflare. The browser test dispatches requests to the compiled Worker in-process, substitutes signed synthetic provider responses, and blocks DNS for the test browser. Windows Chrome or Edge is auto-detected. Set CHROME_PATH for an alternative installed Chromium. The board fixture contains no tide deadline. The tests exercise normal founding, order filing, concurrent writes and charter recovery. Initial creation of a live timed world, physical phones, embedded cookie delivery, and unattended progression were outside the rehearsal.

## Native storage and migration

The source and built `.openai/hosting.json` must identify `appgprj_6b0ed47bcd8c8191993ac08da2e25c04`, bind D1 as `DB`, and leave R2 null. Sites supplies the project-bound logical binding. The native contract does not expose an independent physical database identifier in the Worker. The build checks the project manifest. Dynamic requests check the fixed production origin, its configured match, and the complete SQLite definitions, indexes, and triggers in the new namespace. Missing or mismatched schemas return 503 before account or game queries. A copied identical schema cannot establish physical database identity.

The only new migration is `drizzle/0003_shared_world.sql`. It creates `crw_login_requests`, `crw_sessions`, `crw_sea`, `crw_charters`, `crw_tides` and three indexes. Earlier SQL files and snapshots match the archived v7 package byte for byte. The journal appends entry 3. No backfill or seed records are part of the migration. The normal game visitor lazily opens a fresh world. The new Worker uses the established Google callback, PKCE, nonce, state, signature and subject verification. Its login and session cookies have the `__Host-crw_` prefix. The game queries only its own charter, world and journal tables. Previous table and solo-game URLs return 404 in this candidate. v7 data and browser-local practice saves are left in place.

## Handoff for the publishing owner

1. Recheck the existing public Site with native `get_site`, target identity, active v7 version, public audience, origin and presence of the existing Google bindings. Avoid reading secret values. Record the native database overview and applied migration history if available. Review any unexpected existing `crw_*` objects or differences in the known migration history before proceeding.
2. Open the existing Site's source with the native Sites source helper and its scoped source credential. Preserve the prior opening result. Copy the reviewed files identified by `.crownreach/site-source-files.json` from this checkout into that native source checkout. Preserve unrelated tracked source and the project's manifest identity. Run the explicit build script. Verify the manifest, Worker digest, complete migration tree and test results against this handoff. On a fresh checkout, use the project's locked dependency installation. Skip machine-local dependencies, local databases, test profiles, outputs and Git metadata when copying.
3. When approved for publication, run the native source helper with the retained source result and an absolute archive path. Use its returned project ID, commit and verified archive for `save_site_version`, then `deploy_site_version` with the existing audience. Native Sites applies pending migrations before Worker upload. If the result is uncertain, inspect deployment status and migration state before any retry.
4. On the native URL, check the signed-out landing, board assets, 401 from signed-out `/state`, and the Google sign-in entry. With authorized Google test accounts, verify the actual callback returns to `/`, two distinct charters share public state, one captain cannot read the other's pending order, chart/3D retain the same charter and order, and signing out one captain leaves the other active. Observe first-world initialization and a normal return. Local proof does not establish hosted consent, audience integration, database attachment or hosted progression.
5. For an application rollback, use the existing saved v7 version `appgprj_6b0ed47bcd8c8191993ac08da2e25c04~appgver_6d3767c49fb48191ab6317ed503e4dc3`. Its recorded deployment is `appgdep_6b106dc32cd08191afd19cb032634298`. Recheck public root and v7 rejoin. Leave additive tables in place even on an upload failure. The candidate installs no scheduler or standalone writer.
