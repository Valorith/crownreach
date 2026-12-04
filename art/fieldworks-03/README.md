# Fieldworks 03 · Working Waterfront

Sixteen original model/icon pairs cover characters and working props in the first four Crownreach art packs. Search the Harbour Register by name, region, category or use. Choose **View on board** to see one model at authored scale on the developer specimen parcel. The preview is private. The beam-scales mark also identifies the market inspection action at an actual market. The other marks are available to item editors. These pieces do not create buildings, recruit units or add inventory to existing worlds.

The portable exports archive includes a browser index, a JSON manifest, 16 GLB meshes and 16 SVG icons. Open the index locally to search or inspect an icon at 24 and 32 px and locate its corresponding model. Open the GLB in a glTF viewer or Blender for inspection from other angles. The separate contact sheet depicts the actual exported geometry.

## Editing and restoring

The model recipes live in `art/fieldworks-03/models.mjs`. The mesh workshop and GLB exporter are in `art/fieldworks-01/workshop.mjs`. The paired icon paths are in `world/waterfront-marks.js`. All geometry, vertex paint and icon paths were authored for Crownreach. All rights reserved by the project owner. No external image, texture, font or mesh files are required. The mesh workshop uses Three.js 0.180.0 under its MIT license; the editable package declares that exact dependency.

From the editable archive root, install the declared dependency and run `node art/fieldworks-03/models.mjs`. This recreates all GLBs, SVGs and the manifest. Each manifest entry identifies its primary pack, cross-use tags, bounds, tile footprint, placement scope and SHA-256 for both exports. Version 1 uses a single material with vertex colors, one mesh per miniature and a ground origin. The models are static. Source files and provenance travel separately from browser requests.

In the full checkout, `node scripts/build-site-world.mjs` builds the local release. Run `node tests/waterfront-library.mjs`, `node tests/harbour-browser.mjs` and `node art/fieldworks-02/proof.mjs --waterfront` for the library contract, interactive proof and GLB contact sheet. See `art/COVERAGE.md` for the production and backup ledger.
