# Pasture and Mill · Crownreach Fieldworks 10

Open `index.html` inside the extracted game-ready archive. Each entry has an original GLB miniature, a matching SVG mark and a rendered portrait. Search the collection by name, category or region. The marks appear at inventory sizes of 24 and 32 pixels. In the developer Harbour Register, search **fieldworks-10** for this edition and choose **Preview on board** to inspect a miniature at game scale.

The stepped hopper at a commissioned parish packet mill shares its drawing with the editor specimen. It stands beside the cart lane between transfers. The existing grain dray moves to the outward end when the mill issues a public lot. Its cargo and the destination rack reflect settlement. Farm animals, orchard equipment and the other new specimens are library assets. The batch introduces no new production rules.

## Editable source

From the extracted editable-source archive, run `node art/fieldworks-10/models.mjs`. The archive includes its exact Three.js dependency files and license. Each model is Y-up, rests on the ground and uses a single parcel. Materials, geometry and marks are original Crownreach artwork. All rights reserved by the project owner.

## Reproduce locally

```text
node art/fieldworks-10/models.mjs
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --husbandry
node tests/farmstead-transfer.mjs --husbandry
node tests/compact-catalog.mjs
node tests/harbour-release.mjs
node tests/harbour-browser.mjs
node tests/site-world-release.mjs
node tests/site-world-browser.mjs --rehearse
node art/fieldworks-02/proof.mjs --husbandry
python tests/fieldworks-package-size.py --base e00652e --gate-v12 --write-archive outputs/fieldworks-10/crownreach-fw10-candidate.tar.gz
python art/fieldworks-03/backup.py --husbandry <new-destination>
```

## What the board shows

The established synthetic parish starts with one reserve and an open commission. The keeper files the existing three-store packet-mill refit. Once resolved, both players see the hopper at the inner end of the lane. On Tide 5 the dray carries the issued lot towards the Tern depot. In the matched comparison with no commission, the cart stays empty, the keeper keeps the reserve, and the depot receives nothing. A second captain takes the issued packet and receives three stores and two standing at Tide 10. Two independent fixture accounts used the packaged Worker for filing and projection. Settlement used the game's existing functions on disposable copies. The deadline remained unchanged.

The new equipment contributes 270 static triangles to the existing estate draw. The models across the batch have 270–2,828 triangles each and total 1,355,876 GLB bytes. The same 50 inventory marks produced 50 distinct alpha silhouettes at both 24 and 32 pixels. This establishes pixel distinction; recognition by first-time players and performance on physical phones still need playtesting.

## Local delivery gate

| Compared package | Worker bytes | Normalized deployment archive bytes |
|---|---:|---:|
| Previously accepted v12 source rebuilt locally | 5,129,981 | 2,760,228 |
| Fieldworks 09 | 5,413,739 | 2,954,702 |
| Fieldworks 10, including both farm batches | 4,764,489 | 2,436,514 |

The 13-member archive has SHA-256 `dd844321059f11df0f84543d9014482a795b195753d77cb128399f1ddf4496aa`. Its Worker has SHA-256 `e1c7c64a967bc4563f89d79f35b9ba9b8e6298213545c5fb08ab2fdb4396ed8b`. The guard compares identical archive formats and rejects releases above the 2,760,228-byte normalized v12 baseline. A real Sites save and deployment remain native service checks. Use the native source helper for that step and compare its unpacked entries with the reviewed local archive.

Private meshes remain embedded. The build delta-encodes triangle indices and compresses them; an authorized editor request restores the original GLB and verifies its SHA-256 before serving it. All 188 models restored byte-for-byte. Ordinary board startup fetched no catalog GLB or private thumbnail. The build still uses the existing single D1 binding. There is no storage migration or new bucket.

The native Sites publishing guidance specifies the Worker archive and bindings but gives no numeric Sites archive ceiling. Cloudflare documents a 64 MiB uncompressed Worker limit and a separate one-second startup limit; either host may still reject an exact build. Hosted startup and acceptance for this candidate have yet to be measured. Before another large, asset-heavy release, run the same guard. A future detached-media trial needs an authorized isolated Sites project with existing file storage, exact digest readback, role checks and rollback to the old pin. The local prototype is in `tests/immutable-media/`. [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/#worker-size)
