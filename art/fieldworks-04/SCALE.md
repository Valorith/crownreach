# Freight Landing scale check

Fieldworks 03 and 04 were built locally with the same tools. Run `node scripts/build-site-world.mjs`, `python tests/fieldworks-package-size.py` and `node tests/fieldworks-scale-browser.mjs` from the project root. The package comparison creates a normalized tar.gz of the 13 exact deployable files, sorted, timestamp zero, gzip level 6. Actual hosted transport, runtime limits and billing were not measured.

| Bytes | Fieldworks 03 (d920e1e) | Freight Landing | Increase |
|---|---:|---:|---:|
| Compiled Worker JavaScript | 3,350,183 | 3,628,546 | 278,363 |
| Compressed deployment archive | 1,555,007 | 1,740,086 | 185,079 |
| Base64 characters holding curated GLBs and PNGs | 1,118,116 | 1,360,752 | 242,636 |
| Archive bytes attributable to these binary literals | 824,465 | 999,663 | 175,198 |

The measurement decoded every embedded GLB and PNG and compared it to its source file. The Worker contains all 50 curated GLBs and 14 original PNGs. The remaining 36 shelf thumbnails are SVGs. Removing only the GLB/PNG literal contents from each measured archive accounts for 94.7% of the archive growth. The candidate Worker SHA-256 was `5ab6d4b34e9f647c222e664a897d19db1a3b06ff96b457c97e5e51dd3e425e2a`.

At 390 × 844 in Chrome with reduced motion, an 80-entry synthetic category using repeated art rendered 24 cards initially and fetched 10 visible thumbnails. Explicit paging yielded 48, 72 and 80 rows. Jumping to each page control, then to the final asset, loaded 40 distinct thumbnails and triggered zero offscreen image source assignments. Already rendered cards retained DOM identity. Exact search returned the last record. Synthetic entries exist only in this browser test. In a fresh ordinary captain's session the actual 3D board drew with 47 requests, zero catalog or GLB/PNG requests, and no external traffic. The painted scow and barrow use the shared public procedural geometry.

## Proposed isolated storage prototype

The native Sites hosting and storage guides document one D1 binding for structured data and an optional R2 bucket binding for files. The current release manifest declares the project DB and no bucket. Prototype in a separate checkout with disposable local D1 and R2; leave the production manifest, schema, accounts and world untouched.

1. Keep the existing D1 as the sole authority for saves, catalog editions and developer authorization. Test an optional `BUCKET` for immutable binary content. Derive object keys server-side from the media type and SHA-256 of validated canonical bytes. A digest identifies content; it grants no read permission.
2. Validate allowed types, dimensions and byte/triangle budgets; reject external references and active SVG content. Stage bytes without publishing them. Read back and verify hash, type and length before activating an edition. Use an expected-revision transaction in D1 to bind an edition to the exact digests. A failed upload, missing object or racing activation must leave the previous edition usable. Retry identical bytes idempotently.
3. Preserve the Google developer allowlist for editing, original files, unpublished art and previews. Serve public derivatives only for explicitly published visual references; keep private originals and drafts behind their existing role and scope checks even when a caller knows the digest. Partition caching by visibility. Browser startup should request only media needed by the current board.
4. Keep old edition-to-digest references and underlying objects for pinned worlds, private order history and rollback. Rehearse v10 and old-edition reads before and after activation, retirement, a missing object and app rollback. Keep the previous embedded build recoverable. Disable deletion during the prototype.
5. Pass the role, pagination, ordinary startup, rollback and missing-media tests, then repeat these byte measurements. Actual project-bound bucket provisioning, authorization, object durability and native upload limits require a separately authorized hosted test. No storage changes were made for this checkpoint.
