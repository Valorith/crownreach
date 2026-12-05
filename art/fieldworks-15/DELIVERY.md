# Delivering the Civic Commons

Use the existing single-Worker embedded format for the next authorized release review. It fits the project's historical archive budget with the housing and civic collections included. The live Site remains v14. All new figures below come from local builds and synthetic fixtures.

| Build | Raw Worker bytes | Normalized 13-file archive bytes |
|---|---:|---:|
| Live v14 source f090712, rebuilt locally | 5,254,707 | 2,745,074 |
| Housing source 8253c66, old packing | 5,611,034 | 2,954,366 |
| Identical housing source, only codec changed | 4,904,861 | 2,484,364 |
| Civic plus housing, final embedded candidate | 5,029,505 | 2,554,677 |
| Civic, detached local prototype | 2,685,463 | 855,924 |

The final candidate is 399,689 archive bytes smaller than the preceding housing build. Against the historical 2,760,228-byte v12 package it has 205,551 bytes of headroom. That number is a project regression threshold. The Sites packaging reference supplies no contractual maximum at that figure. The verified standard archive contains the Worker, hosting manifest, existing migrations and their metadata. Its SHA-256 is `bc40886c0c274cd05c9a817b577bfd260943bc02843dfde81d4f5b8dc1684691`. The raw Worker's SHA-256 is `097b55e4811149b25ffd533751a7885db7c5fa15b644db763908201c7880a07d`.

The encoder reuses exact coordinate words seen earlier on the same axis within a model. All 304 GLBs restored their original 13,091,212 bytes. Readers verify the original digest and fail closed on damaged input. All 18 negative cases passed, as did older-format reads. A warm Node 24.22.1 sample of the 304 private asset decodes measured 0.48 ms median, 1.54 ms p95 and 4.44 ms maximum on this Windows machine. Hosted request latency and cold execution still require measurement. All geometry and existing pinned original digests are preserved.

## Native package and review

The current native Sites Worker ESM starter requires a single server entry and a hosting manifest, and directs authors to embed client assets. It gives no contract for an extra uploaded media module or a separately served archive member. The embedded candidate uses the current native layout and the existing project-bound DB. The deployed application's bucket declaration remains null. A saved version provides a reviewable source and archive; hosting acceptance, real sign-in and runtime checks occur separately. The historical housing-only archive does not need a native save to establish its size. [Sites guide](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)

For release review, verify the commit and exact archive digest against the staged checkpoint. The existing v14 charter and sealed order reopened in the local candidate and in v14 again, at the same revision with unchanged serialized state and regional stock. Following authorization, check the native archive acceptance, active version, signed-out Google entry, retained captain in both views and ordinary denial of private originals before declaring a live result. Code rollback must target the previous version on the same Site.

## Optional detached edition

The test-only importer accepts objects from a fixed manifest at the existing verified Google developer boundary. With local workerd, D1 and R2, the rehearsal tests digest-addressed writes, duplicate uploads, missing/corrupt data, readback before publication, two racing activations, cold reopen and rollback of edition pointers. Ordinary captains receive no access to protected originals. The 390 px local browser loaded 10 thumbnails on the first page of 24. An ordinary 3D visit made 80 requests and zero catalog/mesh requests. The catalog contains 608 detached objects totaling 13,548,532 bytes. The detached envelope excludes the object-store bytes and test-only ingestion wrapper. [Importer tests and protocol](../../tests/immutable-media/README.md)

An independent hosted trial would require an authorized private environment with its own DB, private BUCKET and verified test-developer subject. The current public Site's contract offers no separate private runtime for a saved public version. No second Site, bucket, binding, role grant or paid resource was created. For pricing scope and the isolated trial procedure, see the [housing delivery notes](../fieldworks-14/DELIVERY.md).
