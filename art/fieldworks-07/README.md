# Roadstead flotilla · Fieldworks 07

Twenty original hulls and twenty matching item marks for Crownreach. Search **roadstead** in the Harbour Register, or choose a Naval fleet filter. Preview a ship afloat at Galehaven, or select its mark in an item draft.

The boarding cutter serves as the player’s existing moored Harbour cutter in a relief-enabled world. Its asymmetric boarding steps extend over the gunwale and the little pennant uses the captain’s paint. Select the hull or its existing shortcut to inspect relief destinations and compare outer and sheltered courses. Existing cargo and receipts keep their freight-specific models. Private orders, vessel ownership, route timing, balance and catalog editions continue to follow the existing game rules. The other nineteen hulls are editor specimens with selectable marks.

| Fleet | New | Distinguishing features |
|---|---:|---|
| Utility and support | 10 | Boarding steps, messenger reel, bridle tow catamaran, cork rescue double-ender, sheltered litter launch, leadline survey tripod, moored lightship, caulking punt, raised salvage portal and pump float |
| Fictional combat | 5 | Low canvas scout, dispatch roost, outward-rigged twin pennons, bell watch and ceremonial muster ark |
| Fishing | 3 | Rack of funnel traps, forward ribbonweed rake, and corkline drift net |
| Transport | 2 | Stair ferry for a high quay and orchard skep carrier |

## Source and export

The original models, silhouettes and marks are Crownreach artwork. All rights reserved by the project owner. The export has one matte vertex-painted mesh per ship, a grounded Y-up origin, bow along +X, and a one-tile editor footprint. Dimensions, regions, use, triangle counts and SHA-256 digests are in `manifest.json`.

The editable archive contains the original geometry recipes, the boarding cutter’s shared board geometry, the original mark registry, and a licensed subset of Three.js 0.180.0 for offline rebuilding. Extract it to an empty folder and run `node art/fieldworks-07/models.mjs` with Node 24. The game-ready archive contains a standalone searchable `index.html`, local model portraits, the SVG icons and the GLBs. Opening the gallery requires no game account or web server.

## Verification and size

The 20 models total 12,459 triangles, 181–1,296 per ship, and 676,512 uncompressed GLB bytes. The boarding cutter submits 181 triangles in one draw. The two profile views and GLTFLoader contact sheet use the exported models. The board uses the shared procedural cutter directly. In the tested Tide 4 charter, the outer quote showed T7 and sheltered showed T8. Selecting sheltered through the cutter updated the existing quote with zero game writes. A separate legally filed packet replayed from tile 65 through 70 to 108, returned 3 stores and 2 standing at T7, and showed only the freight hull during transit and receipt. The original GLBs and protected previews use the existing authenticated Register path. The ordinary player’s browser fetches no catalog originals.

Run `node scripts/build-site-world.mjs`, `node tests/naval-coverage.mjs`, `node tests/pilotage-browser.mjs --roadstead`, and `node art/fieldworks-02/proof.mjs --roadstead`. Stage the two archives and proof images with `python art/fieldworks-03/backup.py --roadstead DESTINATION`.

Against v11 (`dab8ed3`), the Worker grows from 4,567,828 to 4,810,438 bytes. The normalized 13-file deployment archive grows from 2,386,768 to 2,548,667 bytes. Of the 161,899 additional compressed bytes, 153,323 are attributable to embedded model and PNG data. Use `python tests/fieldworks-package-size.py --base dab8ed3` to reproduce. Native hosted size, physical handset performance and unaided icon recognition require separate verification.

Before scaling to hundreds more ships, use an explicitly authorized isolated Sites environment to prove private upload of a small digest-addressed object set, verify every byte before activating the manifest, and test old edition retrieval, missing/corrupt responses, ordinary-user denial and rollback. Keep the public cutter independent of the private object store. The local prototype is described in `tests/immutable-media/README.md`. This intermediate batch uses the tested embedded build.
