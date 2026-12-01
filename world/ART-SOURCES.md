# Crownreach original diorama assets

The local Git revision identifies the art. The terrain, animation, models and symbols in the diorama are generated from source. There is no master Blender file, texture download or GLB to recover.

| Versioned source | What to preserve |
|---|---|
| `world/foothold.js` | Original SVG pictograms for the open hoop, held ensign, crossed blades, landing, application and withdrawal. `world/winter-mesh.js` builds the corresponding 3D daymarks, hauling jib, slung fish creel, ramp cleats and handrail, moored net tender and oilskin-clad crew. Shared geometry and seat colours come from `world/coast-mesh.js`. `world/coast-camera.js` frames and hoists the signals. `world/deck.js` and `world/deck.css` place the compact action strip and announce access changes. The existing container is in `world/chart.html`; rules and public berth records come from `world/fishery.mjs`. |
| `world/coast-mesh.js` | Original coastal terrain, vegetation, buildings, ferry, cutters, ochre freighter, cart, wharves, rigged pannier train, canopied salt lighter, sling bales, dock shear legs, mesas, salt pans, the local factor’s bronze beam balance, canopies, palms and smokehouse. Contains their material colours and dimensions. |
| `world/jungle-mesh.js` | Original Rainward relief, canopy crowns, buttressed trunks, ferns, stilted loomhouses, warp, finished rope coils, gauge shoal, paddler, canoe and working capstan. Requires `world/coast-mesh.js` for the shared coloured geometry. |
| `world/jungle-catalog.js` and `world/jungle-instrument.js` | Authored watershed footprint and routes, original loom, plait, channel, vessel and rigging icons, and the contextual work slip. `world/jungle-economy.mjs` and `world/freshet.mjs` drive workshop and rig states. |
| `world/winter-mesh.js` | Original White Reach skyline, layered snow firs, timber pitch station, ice and flags, winter sled and cutter with crew, shoreline net loft, drying nets and source kegs. The shared mesh primitives come from `world/coast-mesh.js`. |
| `world/winter-catalog.js` and `world/winter-instrument.js` | The northern footprint, waypoints and original six station, ice, trade and vessel pictograms. The instrument reads the production and load states from `world/winter-economy.mjs`. |
| `world/coast-camera.js` | Lighting, shadows, sea shader, baked shoal field, regional dust, seasonal ice crossing, flood gauge and freight movement, scene composition, picking and movement along filed routes. |
| `public/great-chart.js` and `world/regional-catalog.js` | The authored coast coordinates, inland footprint, stations, wet waypoints and land roads used to place models. |
| `world/deck.js`, `world/chart.html` and `world/deck.css` | Object nameplates, interface artwork, camera controls and touch layout. |
| `world/packet-instrument.js` and `world/regional-instrument.js` | Hand-drawn SVG pictograms, trade slips, factor controls, cargo stamps and receipt treatments. |
| `world/packet-view.js` and `public/miniatures.js` | The shared quay names and engraved pieces used by the existing manifest. |
| `world/assets.mjs`, `package.json` and `package-lock.json` | Module paths and exact renderer dependency. Three.js 0.180.0 is MIT licensed. Its license is served by the local app at `/three-license.txt`. |

The model and UI work above was authored for Crownreach. ThinMatrix's HomeGrown is an art-direction reference. Its game models, images, audio and textures are absent from these files. The checkout currently has no top-level project license. A private backup does not grant a redistribution license.

### Blue Gate and the lee passage

The new original model source in `world/winter-mesh.js` contains six tracked floes, the striped ice boom and warning pennants, the steps and pilot light at the cutter landing, Bell Skerry's sheltered ship's bell, and the buoy marks. `world/coast-camera.js` owns their tide-driven movement, camera framing, route directions and synchronized berth positions. `world/winter-instrument.js`, `world/deck.js` and `world/deck.css` supply the pictograms, keyboard controls and object-attached route comparison. These five files are the changed art sources. They use the original mesh primitives in `world/coast-mesh.js`, route coordinates and timing in `world/winter-catalog.js` and `world/regional-catalog.js`, and the pinned Three.js dependency. No standalone model or texture binary was authored.

The visual comparison used the creator's garden still with a small cabbage tag and distinct growth silhouettes. At the crossing, an intact pair of runner tracks, separated ice, and the gate boom convey the route state, while a small ticket carries the figures. The first Crownreach capture showed the alternate route passing across the Warden Steps building. The final pass gives it a modeled waterside handoff and a distinct bell silhouette at the next turn. [ThinMatrix's official HomeGrown still](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1894560/570cc596f81262cc7aaed5775a9a57e1fe53c8eb/ss_570cc596f81262cc7aaed5775a9a57e1fe53c8eb.600x338.jpg)

For a compact milestone backup, keep the listed source files from the specified Git revision and the selected gameplay evidence. The full working implementation and test harness are versioned in the checkout. Generated Worker bundles, package installations, browser profiles, databases, credentials, captures from unrelated tests and reference-game screenshots are unnecessary for the art backup.
