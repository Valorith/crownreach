# Local immutable catalog media

Run `node scripts/build-site-world.mjs`, then `node tests/immutable-media/rehearse.mjs`. This rehearsal uses the installed Miniflare and workerd, disposable persisted D1 and R2, and the packaged game's synthetic Google provider. The two browser-session cookies come from that provider. It disposes both emulator instances and removes its temporary data. No hosted account is required.

## Runtime contract

Within the existing game's authorized catalog GET branch, call `readEditionMedia(env, editionId, path)` with the release's fixed manifest digest and previously allowlisted path. D1 checks whether the edition was ever activated and supplies the path's size, MIME type and digest. R2 keys include type and digest. Each GET verifies exact length and SHA-256. All replies are private and uncached. The placeholder for a missing or damaged image identifies unavailable artwork. A missing or damaged mesh returns 503. Unpublished editions and unregistered paths also fail closed. These modules do not add a public object route. Normal game freight renders from its existing public geometry.

## Local installation and rollback

On an independently created disposable database, install the game's existing migrations and then use `installPrototypeSchema(db)` once to create two prototype tables and an index. The real game's schema guard and Google subject allowlist continue to apply. These tables have no foreign keys into game state. App startup and reads never create tables. The fixture helper `operatorStore(mf, sessionCookie)` checks the original Worker’s `/catalog` gate before every stage or activation. This helper is test apparatus with direct Miniflare binding access.

1. Supply a trusted build manifest of `{path, type, bytes, sha256}` records and a function returning the local bytes for each record. `mediaEditionId(entries)` canonicalizes paths and computes the edition digest. `stage(entries, readBytes)` validates each file, writes to R2 using a checksum and create-only condition, then reads back and hashes the object. Partial staging cannot activate an incomplete edition. A retry can fill missing objects. Pre-existing corrupt objects are kept detectable.
2. `activate(editionId, expectedRevision)` rechecks the staged records and object contents. One conditional D1 insert appends the new revision. In a concurrent attempt only one caller advances the revision. Until that succeeds the edition is unavailable to the delivery helper.
3. Roll back by activating a previously verified edition against the current revision and using a compatible release pinned to it. The ledger keeps old edition/digest references readable after a later activation. The rehearsal tests two different contents under one logical path, cold reopens both storage bindings, and verifies retained sessions. It exercises stored catalog-edition pins. Linking future mutable item definitions to a media edition is separate work. The public freight models used today have no remote asset dependency.

Native Sites documents D1 and an optional R2 file binding in the hosting manifest. The supported file interface is the server-side bucket binding. Ordinary Sites publishing packages the Worker and applies pending schema migrations. The storage guide does not document an automatic asset-to-R2 seed step on deployment. A hosted rollout would need an authorized, verified private ingestion process, a separate activation check, and preservation of the previous app and digests. This local test does not establish that hosted operator path, bucket provisioning or hosted rollback. D1 and R2 do not share one cross-service transaction; content validation on read also covers damage after activation. Do not promote the local schema, test helpers or a bucket binding as an automatic deployment step.

The fixture uses Cloudflare's documented [R2 binding operations](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/) and [Miniflare R2 bindings](https://developers.cloudflare.com/workers/testing/miniflare/storage/r2/).

## Request-level importer rehearsal

`node tests/immutable-media/importer-rehearsal.mjs` exercises a separately compiled, local-only wrapper around the packaged Worker with nine real model, mark and preview files. Add `--all` for the full art library and detached Worker. Both commands use new disposable D1 and R2 stores and synthetic Google sessions. The ordinary Worker has no importer route. The wrapper hardcodes its approved release manifests during the rehearsal build.

| Local route below `/__local-media/<edition-digest>` | Operation |
|---|---|
| `PUT /catalog/originals/<id>.glb` or `PUT /catalog/miniatures/<id>.<svg\|png>` | Stage exactly one named manifest object with the declared MIME type. The Worker caps streamed bytes, checks exact size, hash and file format, conditionally creates the digest key, reads it back and records the verified association. A repeat preserves the original R2 version. |
| `POST /verify/<zero-based-page>` | Recheck up to eight sorted manifest records against D1 and the actual R2 bytes. A failed recheck invalidates that page's verification for this revision. |
| `POST /activate` | Publish only when all pages passed for this edition and revision. A conditional insert allows one winner when two operators use the same revision. |
| `GET /catalog/…` | Read a file through this edition's historical publication record and verify its digest. Unpublished editions remain inaccessible. |

Every operation first executes the actual Crownreach `/catalog` Google-session and developer authorization check. Writes also require the exact same Origin. The two POSTs accept empty bodies and a quoted expected revision in `If-Match`. Uploaders cannot supply file names beyond the manifest, bucket keys, mutable manifests, alternate buckets, MIME overrides or account identifiers. The harness creates the import verification table before starting the rehearsal. It performs no world or charter writes.

The rollback test uses a synthetic previous edition with a different, genuine GLB at the same logical path. It requires fresh page verification, reactivates the prior edition and cold-opens both sets of bytes. A game's compiled release still chooses its pinned edition. Rolling back a running game also requires selecting its matching Worker version. Page checks assume the application's only bucket writer creates immutable objects. Out-of-band object damage after a check remains possible across D1 and R2; the read path checks the digest again and fails closed or displays the existing unavailable-art placeholder. Hosted operator grant, provisioning, resource quotas and cross-version deployment still require a separate authorized rehearsal.
