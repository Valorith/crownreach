# Headwaters and Highcuts

This completes the 50-pair Mining, Quarrying and Forestry collection. Fieldworks 20 adds 30 original land models and 30 corresponding item marks. Rainward and White Reach each contribute eight pairs, Tern and Ochre seven apiece. Four workers, four vehicles, five structures, eight tools and nine resource landforms make up the new set. Each model has one mesh and a ground origin. They range from 70 to 1,056 triangles.

Use the Harbour Register collection filter or open the standalone backup gallery, `extraction-gallery.html`, and search by name or region. The export archive carries the GLBs, SVGs and both collection manifests. The editable archive contains the original model recipes, icon paths, shared board pieces and the licensed subset of Three.js needed to reproduce them offline.

## Sedge House

The hanging bast bundles in front of the raised workshop show the current public raw stock. Each sheaf counts as one, up to three. A matched Tide 5 browser replay shows three bundles after gathering, or two if a captain spends one store on a hand-laid commission. The visiting captain sees the material leave. The identity of the buyer and their unfinished braid remain private. The earlier Fennec baskets still represent public salt. These two are the ordinary-play pieces in the combined collection. The other 48 are editor parcel previews and selectable item marks.

The three Sedge images show the matched desktop camera and the reduced-motion 390 px view. Desktop keyboard and phone-width touch both select Sedge House on the 3D board and on the same charter's chart. The gather-only refresh keeps Crownleaf's raw stock, Alder's delivered rack and the settled building unchanged. It changes the visible sheaf count while the reader stays at the same place. Cold reopen preserves stock, owner cost and order privacy.

## Reproduce the evidence

| Check | Local command after installing the locked dependencies |
| --- | --- |
| Export originals | `node art/fieldworks-20/models.mjs` |
| Render all 50 on the same gallery plate | `node art/fieldworks-02/proof.mjs --headwaters` |
| Build the Worker | `node scripts/build-site-world.mjs` |
| Compare the Sedge intervention and idle at the same tide | `node tests/buyers-quay-trade.mjs --headwaters` |
| Recheck Fennec salt and its carrier receipt | `node tests/buyers-quay-trade.mjs --extraction` |
| Parcel previews, 24/32 px marks, player/developer and touch | `node tests/pilotage-browser.mjs --headwaters` |
| Hash every published catalogue response and check ordinary denial | `node tests/catalog-media-roundtrip.mjs` |
| Inspect private-page bounds and damaged streams | `node tests/compact-catalog.mjs` |
| Profile exact local Worker against the same art stored individually | `node tests/private-page-profile.mjs` |
| Compare against Fieldworks 19 | `python tests/fieldworks-package-size.py --base 590146c --gate-v12` |
| Reopen a synthetic older save in the candidate and original v14 | `python tests/fieldworks-package-size.py --base f090712 --rejoin-v14 --gate-v12` |

## Packaging and scene QA

The private reader streams at most 128 KiB of inflated page data, retains the requested slice, reconstructs one GLB and checks its SHA-256 before serving. A page key is an internal integer. The normal board and the signed-out landing inflate no catalogue pages. The build only groups when the resulting stream pays for its indexing overhead. Individual streams remain available for large originals and the older decoders are retained.

The final normalized 13-file archive is 2,729,662 bytes, 26,738 smaller than Fieldworks 19 and 30,566 below the previously accepted reference. The raw Worker is 5,864,553 bytes. The backup contains artifact identities, local measurements and art. The release Worker lives in the separate local build output. Native runtime acceptance and physical-device performance have separate verification requirements.

Two observed problems were corrected in this pass. Faceted rock caps and concave stone openings now use correctly oriented or triangulated faces. The Sedge rack's feet use the existing terrace height and its bundled stalks have solid thickness. To reproduce the latter, run the Sedge test above, which records a stable camera and tests hits on the projected rack.

For the separate scene audit, use the Fieldworks 19 `board-desktop.png` as the first lead. Verify the conifer between the quarry approach posts and the cottage/foliage cluster against actual ground coordinates and another view. The single image establishes screen overlap only. No general foliage placement changes were made here.
