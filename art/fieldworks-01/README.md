# Crownreach Fieldworks 01

Eight original static miniatures for later world dressing. The GLB files are self-contained glTF 2.0 meshes with normals, indexed triangles, a matte PBR material and vertex pigment. There are no external textures. The characters and transports are posed. They have no rig, clips, collision mesh or simulation state. Fitting and picking in a live scene are a future integration step.

![Four regional pairs and their item marks](fieldworks-01.png)

## Using the library

Import any file in `models/` with the game's Three.js GLTFLoader or Blender's glTF importer. Place the root on the terrain or water surface. The library shares Crownreach's Y-up board units (current hex radius 2); undisturbed authorship origin is at the ground/water reference near the footprint centre. Positive Z is the facing direction of the pilot, mule, sledge and canoe. The contact sheet frames each object individually for inspection. `manifest.json` records each asset's actual min/max extents, ID, region, category and triangle count.

The four optional SVGs in `icons/` use a transparent 24-unit grid and an engraved outline. Their filenames match the existing visual mark IDs (`linen`, `salt`, `resin`, `coil`). These are alternative illustrations for existing items, with no new item IDs or catalog definitions.

## Source and private backup

Keep `models.mjs`, `workshop.mjs` and the four SVG masters as the original art sources. The models and marks were drawn procedurally for Crownreach without external meshes, textures or reference media. The geometry tools use Three.js and its RoundedBoxGeometry from the repository's existing locked dependency. Keep the repository lockfile with the source to rebuild. The PNG is a review plate generated from the exported GLBs. The generated models and manifest can be rebuilt or backed up as delivery files.

From the repository root, run `node art/fieldworks-01/models.mjs` to rebuild the GLBs and index. Run `node art/fieldworks-01/proof.mjs` to import every file, verify triangle counts and render the plate in local Chrome. Set CHROME_PATH if using another installed Chromium executable. Rendering uses local modules and intercepted in-memory fixture URLs.
