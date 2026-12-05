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

### Daylight grade and cream chrome

One grade and one chrome layer now set the look of the whole board. Keep these four sources together.

| Source | What it holds |
|---|---|
| `world/coast-mesh.js`, `daylight()` inside `pigment()` | The colour grade. Every authored tint in the Pearl coast, Ochre March, White Reach and Rainward Weald passes through it once: fuller mid-tones, olive meadows turned to fresh green, light tints (snow, plaster, sailcloth) left as authored. Change the look of the terrain and models here; the individual hex literals stay the original authored palette. |
| `world/coast-camera.js`, light and sea setup in `makeCoast` and `waterFragment` | Cool skylight, warmer sun, soft shadow edges and the brighter turquoise sea. |
| `world/style.css`, `:root` | The shared tokens: `--cr-display` (rounded display stack), cream plate, lip, ink, sun accent, teal action. `world/deck.css` and `world/preview/accounts.css` read them. |
| `world/deck.css`, section “Daylight chrome” at the end | Cream rounded plates for the mast, tide, toolbars, region tabs, chart labels, the hanging card and its coloured cap (`--cap` per kind of place). The per-instrument rules above it keep their own widths and positions. |
| `world/deck.css`, sections “Lively chrome” and “Purse and tile storage” | All interface motion: press squash, icon perk on hover, plate arrival, card pop, notice slide, counter and coin flourishes, idle bob on small icons. It runs only without a reduced-motion preference, uses the standalone `scale`/`translate`/`rotate` properties so positioning transforms are untouched, and never loops on a control's own box. `cheer()` in `world/deck.js` replays a flourish when a shown value changes. |
| `world/coast-camera.js`, `poseGulls` and the ambient block in the frame loop | Board motion drawn in code: the selection ring springs open and breathes, ownership pickets sway, the shore company breathes, and a three-gull flock (one unlit nine-triangle mesh, never a pick target) wheels over the home water. All of it stops under reduced motion. |
| `world/deck.js`, `silver` and `gold` glyphs | The two purse denominations, a crown on gold and an anchor on silver, drawn in the same 24-unit outline as the other deck glyphs. Goods reuse the existing “Materials & stores” maker's marks in `world/item-marks.js`. |

The display face is a system stack (`ui-rounded` first), so no font file is served. Apple devices show a rounded face; Windows and Android fall back to their bold system sans.

The reference was storyboard frames from [ThinMatrix’s HomeGrown devlog “Programming the Research System”](https://www.youtube.com/watch?v=NWOUna4fSEI&t=82s), about 0:10–1:40: bright saturated daylight, cream rounded panels with a soft lower lip, pill-shaped HUD counters, rounded slot buttons and a coloured awning over the shop panel. Only low-resolution frames were available; the audio and captions were not. No reference media is included, and the awning stripe, slot art and typeface were not copied.

### Heron Sill and the Crownleaf portage

Original modeled art lives in `world/jungle-mesh.js`. It builds the shingle bank and its walking stones, the pale carved heron on a graduated sounding pole, its floating collar, the timber mooring, a carrier with an articulated stride and rope coil, and the canoe's paddle. `world/coast-camera.js` frames the landing, animates a confirmed crossing, and lifts the water using the same water material as the surrounding river. `world/jungle-instrument.js`, `world/deck.js`, and `world/deck.css` draw and place the route ticket and its pictograms. Keep these five changed art sources together. The landing path and budget also depend on `world/jungle-catalog.js`, `world/jungle-economy.mjs`, the existing `world/coast-mesh.js` primitives, and the Three.js version in `package-lock.json`. The assets are generated in code.

The visual reference was ThinMatrix's garden scene with the small cabbage ticket. Crownreach's first mobile shot covered the mooring with its ticket. The revised composition leaves the porter, gauge and boarding posts in view. On desktop, the initial flooded gravel looked like a separate green polygon. The finished flood shares the river's surface shader, with a moving float and exposed or submerged stones to indicate depth. [Creator's reference still](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1894560/570cc596f81262cc7aaed5775a9a57e1fe53c8eb/ss_570cc596f81262cc7aaed5775a9a57e1fe53c8eb.600x338.jpg)

### Blue Gate and the lee passage

The new original model source in `world/winter-mesh.js` contains six tracked floes, the striped ice boom and warning pennants, the steps and pilot light at the cutter landing, Bell Skerry's sheltered ship's bell, and the buoy marks. `world/coast-camera.js` owns their tide-driven movement, camera framing, route directions and synchronized berth positions. `world/winter-instrument.js`, `world/deck.js` and `world/deck.css` supply the pictograms, keyboard controls and object-attached route comparison. These five files are the changed art sources. They use the original mesh primitives in `world/coast-mesh.js`, route coordinates and timing in `world/winter-catalog.js` and `world/regional-catalog.js`, and the pinned Three.js dependency. No standalone model or texture binary was authored.

The visual comparison used the creator's garden still with a small cabbage tag and distinct growth silhouettes. At the crossing, an intact pair of runner tracks, separated ice, and the gate boom convey the route state, while a small ticket carries the figures. The first Crownreach capture showed the alternate route passing across the Warden Steps building. The final pass gives it a modeled waterside handoff and a distinct bell silhouette at the next turn. [ThinMatrix's official HomeGrown still](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1894560/570cc596f81262cc7aaed5775a9a57e1fe53c8eb/ss_570cc596f81262cc7aaed5775a9a57e1fe53c8eb.600x338.jpg)

For a compact milestone backup, keep the listed source files from the specified Git revision and the selected gameplay evidence. The full working implementation and test harness are versioned in the checkout. Generated Worker bundles, package installations, browser profiles, databases, credentials, captures from unrelated tests and reference-game screenshots are unnecessary for the art backup.

### Alder crest tickets

The paired slip reuses the original salt crystal in `world/regional-instrument.js` and hand-laid rope in `world/jungle-instrument.js`. The ticket arrangement and styling are in `world/crest-ticket.js` and `world/deck.css`. The chart placements are in `world/deck.js` and `world/chart.html`. No new model, raster texture or outside illustration was authored for this pass.

### Strategic shipment marks

The original map marks (the parcel stamp, pale course, direction arrow, receiver ring and printed regional names) are drawn and placed by `world/strategic-atlas.js` and styled in `world/deck.css`. `world/coast-camera.js` projects the same leg geometry used by the moving cargo. `world/deck.js` and `world/chart.html` integrate the marks with the map and logbook. `world/shipment-chart.js` supplies the private itinerary and public weather reading from the existing regional catalogs. This pass adds no external image, model or texture.

### White Reach dispatch stand

`world/winter-mesh.js` contains the original modeled trestle, sailboat, freight sled and brass tally pieces. The mesh uses the existing primitives in `world/coast-mesh.js`. `world/coast-camera.js` places and updates it from the public signal computed in `world/winter-catalog.js`. `world/winter-instrument.js` carries the corresponding accessible fare and earliest passage. There are no new external art assets.

At the matched Cairnwick angle the old yard showed the keg, but the only arrival comparison was on the ticket. A staged boat now marks an earlier lee passage. A sled takes its place when runners can arrive sooner. The final placement leaves snow behind the object to keep both silhouettes clear of the roof. The reference was the creator's official still with the small cabbage tag and visibly different crop states. Devlog playback was unavailable in this pass. [ThinMatrix’s official HomeGrown still](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1894560/570cc596f81262cc7aaed5775a9a57e1fe53c8eb/ss_570cc596f81262cc7aaed5775a9a57e1fe53c8eb.600x338.jpg)

### The returning captain's shore mark

A lost holding lowers the captain's own notched pennant on a leaning spar. Two parted ends of a towline mark a holding that is still theirs but has lost supply. The original procedural pieces are in `world/coast-mesh.js`; `world/coast-camera.js` places them over the remembered tile. The sign uses the existing Crownreach cart and flag pictograms in `world/deck.js` and `world/regional-instrument.js`, with its layout in `world/chart.html` and `world/deck.css`. These source files reproduce the art, including the phone view. The visual reference was the small object-side tag and distinct silhouettes previously reviewed in ThinMatrix's HomeGrown devlog at 8:34. The comparison this pass used the actual before/after map on the same tide. [HomeGrown devlog](https://youtu.be/WTUB5HXJs94?t=514)

### Reedbank, Galehaven's river landing

The bend, low banks, punt, mooring, boathouse, cooper's shed and casks, plank crossing, striped market stall, townsfolk and drying rack are original batched geometry in `world/coast-mesh.js` (`reedbank`). The settlement uses that file's shared timber, building and cloth primitives. `world/coast-camera.js` centers and picks it. `world/regional-instrument.js` draws the original barrel and awning icons. `world/regional-catalog.js`, `world/deck.js`, `world/strategic-atlas.js` and `world/deck.css` attach those states to the existing chart controls. There are no separate asset downloads.

Both tide-14 captures keep the boathouse, jetty, river, camera and lighthouse fixed. The red-striped awning is the finished market's landmark. The small object-side control and distinct building silhouettes follow the previously reviewed HomeGrown devlog at 8:34. Ado's X post returned HTTP 403 during this pass. The persistent-geography direction came from Robert's description. [ThinMatrix devlog](https://youtu.be/WTUB5HXJs94?t=514) · [Ado reference](https://x.com/adocomplete/status/2127947855524753714)

### Reedbank after a surge

The original flood staff, lowered striped boom, damaged path, Willow Cut timber raft, sale stack, and replacement plank run are modeled in `world/coast-mesh.js`. `world/coast-camera.js` exchanges the batched geometry when the public works state changes. `world/regional-instrument.js` contains the original timber and broken-crossing pictograms. `world/regional-catalog.js`, `world/deck.js`, `world/strategic-atlas.js` and `world/deck.css` connect these marks to the forecast, chart and accessible controls. The same bend, boathouse, cooperage and market stay in both tide-22 captures. The public outcome shares the chart with private, separately authorized cargo rendering. Its references are the previously reviewed HomeGrown object-side controls and Robert's direct description of the Ado river sequence. No reference assets were imported.

### Red Notch and Sirocco Slip

The twin sandstone pillars, low spur, sloping strata and wind pennant at Red Notch, and the painted sail loft and barrels beside the crane at Sirocco Slip, are original procedural geometry in `world/coast-mesh.js`. The original canopy, floe, mesa and barge pictograms are in `world/regional-instrument.js`. `world/strategic-atlas.js` and `world/deck.css` draw the private survey lines, Galehaven mooring mark and accessible waypoint labels. To reproduce their positions and behavior, keep `world/coast-camera.js`, `world/regional-catalog.js` and `world/deck.js` with them.

In the close captures, the pass is identifiable by the gap between the stone spires, the slip by its projecting crane and striped roof. A single control sits beside the selected landmark. That comparison follows the sculpted silhouettes and compact object controls in the previously reviewed HomeGrown frame at 8:34. Following Robert's review of Ado’s river-bend sequence, both approaches use existing landmarks and meet at the same growing Reedbank landing as before. The reference footage supplied visual principles only. [HomeGrown at 8:34](https://youtu.be/WTUB5HXJs94?t=514) · [Ado’s river settlement](https://x.com/adocomplete/status/2127947855524753714)

### Heather League carrier

The split plum-and-straw pennon, square lug sail, painted strake, crew, sled and pitch keg are original procedural geometry in `world/winter-mesh.js`. They share Crownreach’s existing carrier frame and `Surface` primitives. `world/coast-camera.js` moves the model along the established White Reach waypoints, turns it into its berth and removes the keg at handoff. The two-color pennon icon and the compact interaction are in `world/winter-instrument.js` and `world/deck.css`. `world/winter-catalog.js` supplies the existing geographic and route inputs.

Against the previously reviewed HomeGrown frame at 8:34, the first phone capture showed the station but cropped the boat off its mooring. The finished camera centers the occupied mooring. The pennon, lug and keg show who is carrying what, with one short control at the quay. [ThinMatrix devlog at 8:34](https://youtu.be/WTUB5HXJs94?t=514)

### The coastal watch

The original private watch beacon in `world/coast-mesh.js` is a timber tripod with a braced iron fire basket, cut flame and split shield. `world/coast-camera.js` places one on the captain’s supplied watch tile and removes it when the post loses its crew or supply. `world/deck.js` contains the corresponding shield icon. `world/chart.html` and `world/deck.css` place the keyboard and touch controls at the holding. These are source assets with no external model or texture dependencies. The two Alder captures were reviewed against the previously observed station-side interaction and clustered silhouettes in [HomeGrown at 8:34](https://youtu.be/WTUB5HXJs94?t=514).

### Free-port mooring ring

The original Fieldworks 25 harbour diopter in `world/mooring-sight.js` supplies the brass aperture, timber legs and crossed slats for both the catalogue and the selected port. `harbourRing` seats it on the terrain beside the port. `world/coast-camera.js` removes it when the survey closes. The anchor pictogram and port dial use `world/deck.js`, `world/chart.html` and `world/deck.css`. The readings come from `world/engine.mjs`. No external model, image or texture is needed for this addition.

On the 390 px capture the crossed slats sit in silhouette against the water beyond the tower. The compact dial leaves both the tower and landing pier visible, using the object-side feedback previously reviewed in [ThinMatrix’s HomeGrown at 8:34](https://youtu.be/WTUB5HXJs94?t=514).

### The Rainward net boat and Marsh brailing frame

The original ochre headrope, open diamond mesh, four cork floats, timber catwalk and dark pilings are procedural shapes in `world/winter-mesh.js` (`winterWork`). `world/coast-camera.js` places the frame and takes the mesh down when the seine fishes. The route in `world/jungle-catalog.js` reuses the existing loaded `reedCanoe` from `world/jungle-mesh.js` and the Marsh berth from `world/winter-catalog.js`. The original net pictogram is in `world/jungle-instrument.js`. The station feedback and layout are in `world/foothold.js` and `world/deck.css`. The new artwork has no external asset dependency.

Compared the phone loom and desktop landing to the previously reviewed station-side feedback in [HomeGrown at 8:34](https://youtu.be/WTUB5HXJs94?t=514). The first frame looked suspended over the water. The final version has pilings and a catwalk to the pier. A sagging line of cork floats and a hanging diamond mesh distinguish the seine from the flat tarred nets at the same scale.

### Rose-salt relay pennon and paid landing

The forked pennon on the desert train and coastal lighter, and the woven teal bindings on the bales, are original procedural geometry in `world/coast-mesh.js`. `world/regional-instrument.js` holds the matching original control glyph; `world/strategic-atlas.js` uses it on the selected shipment. Preserve `world/coast-camera.js`, `world/deck.js` and `world/deck.css` for the water approach, lifting, framing and controls. The existing Three.js dependency and license remain in the project lockfile and vendor notices. No new external artwork or binary model was used.

The previously reviewed HomeGrown sequence at 8:34 informed one choice here: keep the consequence beside the working object. Crownreach uses a customs pennon, strapped cargo and a receiving jetty. In the matched gameplay the final frame moves from the empty salt pan to the lighter and its delivered bales. [ThinMatrix devlog, 8:34](https://youtu.be/WTUB5HXJs94?t=514)

## Estate granaries

The raised granary, its mushroom-shaped foundation stones, loading hatch, pennon and hooped grain barrels are original procedural geometry in `world/coast-mesh.js` (`estateGranary`). The roof and pennon identify the house and its keeper. Only the keeper sees the reserve on the loading apron. Preserve `world/coast-camera.js` for model placement, picking and state updates. The parcel control reuses the original Crownreach granary drawings in `world/house-view.js`, with layout and interaction in `world/chart.html`, `world/deck.css` and `world/deck.js`. The existing Three.js dependency renders the meshes.

## Reedbank’s upland drying floor and salt loft

Original procedural 3D art lives in `world/coast-mesh.js` (`reedbankWardMesh` and `reedbank`). The graded lane spans the Galehaven parcel and the edge of Amber Dye Gardens. Staddle stones, floor planks, trays and posts remain visible when the ventilated clay roof, painted shutters, loading davit and pennant appear. `world/coast-camera.js` handles site framing and picks the underlying estate from the new structure. `world/regional-instrument.js` contains the original salt-loft chart glyph. Preserve `world/regional-catalog.js` for the location and stage identifiers. The original salt bundles in `marketLoads` occupy the trays according to actual public stock. The existing installed Three.js renderer is the sole modeling dependency. No external models or textures were added.

Compared the playable T14 frames with the previously reviewed [Ado river-town sequence](https://x.com/adocomplete/status/2127947855524753714): the quay and river stay fixed while the lane carries activity across a real parcel line. Compared them with ThinMatrix's [HomeGrown at 8:34](https://youtu.be/WTUB5HXJs94?t=514): the low sack platform and stepped, vented roof give the two jobs different silhouettes; selecting the structure opens its own tile controls. The reference footage was reviewed earlier. Crownreach's buildings, terrain and icons are original.

## Salt-counter instruments

The slatted rose-salt crate, bid coin in a hand, wax booking seal and hooked return arrow are original inline SVG drawings in `world/regional-instrument.js`. The cart and lighter reuse original drawings from the same file. `world/deck.css` supplies the paper, ink, pressed-route edge and seal treatment. `world/deck.js` attaches the instrument to its existing modeled pan. These are the exact art and placement sources for backup. No texture, font, reference frame or external model was added.

Compared the matched phone captures with the previously verified [HomeGrown devlog at 8:34](https://youtu.be/WTUB5HXJs94?t=514) and the [creator's gameplay screenshot](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1894560/89096009fa43216d0c043454cded250080bc9444/ss_89096009fa43216d0c043454cded250080bc9444.600x338.jpg). The official screenshot shows a tool's action on the ground and small illustrated controls with counts. At Rose Steps the selected quote now clears the surrounding navigation, leaving the crane and counter visible above it. Two forecast dates and a costed seal carry the extra information a freight decision needs. The official screenshot was inspected directly on this pass. The video could not be replayed here.

## Harbour register

The coil and staddle-stone granary marks are original SVG paths in `world/regional-instrument.js`, alongside the existing salt, crate, keg and loft marks. The register shares the game’s marks. Its specimens in `world/catalog/specimen.js` draw triangles from the original `world/coast-mesh.js`, `world/winter-mesh.js` and `world/jungle-mesh.js` builders. Reedbank isolates the floor and roof triangles tagged to estate tile 48. Model bindings and icon IDs are in `world/catalog/registry.mjs`. No downloaded art or duplicate model files.

The juniper cure mark is an original SVG drawing of a tied sack and berry sprig in `world/regional-instrument.js` (key `juniper`). Its cargo uses `hoistedSalt` in `world/coast-mesh.js`, the same original sling shown at the barge transfer and in the editor specimen. The registered icon and model references are in `world/catalog/registry.mjs`.

The sailmakers’ trestles and striped canvas hall are original procedural geometry in `world/coast-mesh.js` (`reedbankWardMesh`, sail variant). The floor keeps its existing stones and plank bed. Its trestles carry a short fall of canvas, and the later roof adds a ridge, alternating sailcloth panels and scalloped edges. Both stages have the same permanent parcel and picking surface. The registry entries `sail-rack` and `sail-hall` live in `world/catalog/registry.mjs`. The editor draws the same stage geometry via `world/catalog/specimen.js`. The register uses the existing original awning mark in `world/regional-instrument.js`.

The canonical drawn item and stage marks now live in `world/item-marks.js`. This file carries the original salt, sack, keg, timber, fish, granary, stall and salt-loft paths forward from `world/regional-instrument.js` and adds the resin drop, bound bast, rolled sailcloth, net, open drying floor, sail trestles and striped hall. The redrawn hawser is a bound coil; the hand-lay and double-lay tools remain separate original action drawings in `world/jungle-instrument.js`. All marks share a 24-unit view box and use local inline vector paths. The striped hall mark echoes the existing in-world canvas roof. There are no external images, derived reference frames, fonts, or new 3D assets to include in the art backup.

### Rainward riverbank and Sedge House

The Sedge House woven palm roof, dyed cloth awning, clay dye vessels, fitted wheel and loft, rope maker, willow-bank reeds, stepping stones and tied skeins are procedural Crownreach geometry in `world/jungle-mesh.js`. The wheel is an axle-mounted child mesh. The colors along the approach and mud are sampled in world space by `sedgeWash`, using the shared original triangle and pigment helpers in `world/coast-mesh.js`. The view and one-shot craft motion are in `world/coast-camera.js`. The figures, materials and motion were authored for this project. No external textures, model files or reference frames are bundled.

HomeGrown's previously reviewed workshop shots informed the short grounding shadows, matte finish and immediate feedback beside the working tool. The wheel, timber apron, floodplain and the two alternatives belong to Rainward's own craft economy. [ThinMatrix devlog, 5:08](https://youtu.be/WTUB5HXJs94?t=308)

Heather's Rainward packet reuses the original `reedCanoe` hull, paddle, pilot and cargo coil. Its forked plum pennant and cream diamond are original procedural triangles in `world/jungle-mesh.js`. The boat's settled berths and movement are in `world/coast-camera.js`. The contextual instrument uses the existing canoe drawing in `world/jungle-instrument.js`. No new external assets.

The Rowan Roads weighhouse, plank bench, balance pans, braced posts and seamed teal roof are original procedural geometry in `world/coast-mesh.js` (`weighhouse`, `rowanPorch`, `wardLane`, `marketLoads`). `world/regional-catalog.js` identifies the existing neighbor and determines occupancy from settled market stock. The same-view district keeps the original Reedbank geography as in the Ado reference. An open-front silhouette, short shadows and an object-adjacent load control follow the previously reviewed HomeGrown 5:08 frame. No reference media was incorporated.

The Rowan receiving runners, scalloped sailcloth valance and striped salt sack are original procedural geometry in `world/coast-mesh.js`. The short cart-lane, frame, canopy and loading movements in `world/coast-camera.js` use the existing village and market geometry. The chart route, roof and occupied-bench marks are original paths in `world/strategic-atlas.js` with ink and pigment styling in `world/deck.css`. All four source files belong in the private art backup. The river bend, farm and pre-existing buildings retain their positions across the two T14 captures.

### Tamarisk Well

The original procedural basin, domed filter jar, reed ladder, striped pack shade and reserve bales are in `world/coast-mesh.js` (`tamariskWorks`, using the project's `Surface`, `rings`, `beam` and `saltBales`). Both workshops share the existing well footprint's eastern bench. `world/coast-camera.js` integrates them into the existing freight geometry and maps the triangles back to the well. A blue basin surface or a pair of bound sacks represents one banked public lot. The silhouettes remain after release. These assets need no downloaded materials, textures or external model files.

### Tamarisk reserve in motion

`world/coast-mesh.js` contains the original geometry for the twin clay headers, graduated gauge, limestone lip, cork float, open lee shed, scalloped canvas, loading runners, strapped salt skid and broken gypsum apron. The meshes use Crownreach's existing vertex pigments and procedural primitives. `world/coast-camera.js` places the single reserve piece and moves it between its settled positions when a captain witnesses an actual change in public stock. Those two files are the original sources for private art backup. The existing palm, spring, mesas and coastal outline retain their positions. The recorded HomeGrown devlog frames at 5:08 and 8:34 informed the use of a short object-side movement and a state readable from the silhouette. All models and materials were made for Crownreach.

### Alder Downs common landing

The two pivoting hurdle shapes, capped boundary posts, split pennants and wheel ruts are original procedural geometry in `world/coast-mesh.js` (`downsGate`). `world/coast-camera.js` selects the open or held shape from the settled public title. The landmark shares the project's vertex pigments, primitive builders and existing tile picking. `world/strategic-atlas.js` positions the corresponding chart mark. These three files are the private art backup inputs. The boundary uses a single static mesh and no additional animation loop.

The Alder return cues are original procedural meshes in `world/coast-mesh.js` (the horn cleat, released line and spent crossing staves in `returnStandard`). `world/coast-camera.js` positions and removes the transient mesh. The quiet coast retains its existing Downs gate. `world/strategic-atlas.js` reuses the boundary marker for all three chart views. No texture downloads or new per-frame animation are involved.

The original Pearl pilot daymark is built in `world/coast-mesh.js` by `pearlDaymark`. Its timber derrick, pennant, faceted brass lantern and lowered dayboard use the existing procedural primitives and palette. `world/coast-camera.js` places the single static, pickable mesh at Mother-of-Pearl Light only after settlement. These are the original art and placement files for backup.

The Galehaven shore bed, pegged drying slats, drained water surface and furling screen are original procedural geometry in `world/coast-mesh.js` (shoreBed), batched with the existing market loads. Screens use the existing atlas palette and lighting. The bed changes only with settled construction and the regional harvest reading.

The Ochre March wind gap at Red Notch uses original procedural sandstone, wagon tracks and seasonal sand tongues in `world/coast-mesh.js` (`redNotch`, `marchGround`, `notchDrifts`). `world/coast-camera.js` selects the drifts from the existing regional weather. The HomeGrown devlog WTUB5HXJs94 at 5:08 and 8:34 informed the use of a low foreground silhouette, restrained material changes and feedback at the object. No reference media or external assets are included.

Mother-of-Pearl Light’s open tender adds an original forked sailcloth pennant and lashed chest to the procedural timber daymark in `world/coast-mesh.js`. `world/coast-camera.js` places the static, pickable prop from the public escrow or settlement. It has no external artwork or texture dependencies.

Reedbank flood preparations use the original procedural `reedbank` mesh in `world/coast-mesh.js`. The pegged gallery links the same two path ends around the market awning. Decking, timber bents, handrope and high-water strips follow the local river geometry. `world/regional-catalog.js` derives the model phase from settled works and tide; `world/coast-camera.js` reuses the existing village mesh cache.

Markets use the original procedural `marketStall` mesh in `world/coast-mesh.js` (posts, counter, striped awning, keg and crate), placed by `world/coast-camera.js` on every tile that holds a market. The market hall's scalloped awning, pager and carrier buttons are CSS in `world/deck.css` ("Market hall"); the cart and boat marks reuse the deck's existing icons. No outside art is used.

## Landing vista

The sign-in pages show a sunrise coast and a jewelled gold crown. Both were made for this project: the coast is a procedural render (sky, sea and terrain computed by a one-off shader, saved as a 1920×1080 JPEG) and the crown is a hand-written SVG. Neither uses a photograph or third-party artwork. They are embedded in `world/preview/accounts.css` so the served file list is unchanged.

### Fieldworks 08 · Soundings Fleet

The Rainward carrier uses the original shared hull and open rope saddles from `world/cord-cradle.js`. The captain’s visible voyage supplies its coil count, mooring, movement and paddler. The League retains its existing hull and pennant. Editable fleet shapes live in `art/fieldworks-08/fleet.mjs`, `workboats.mjs` and `yard.mjs` in that folder. `world/soundings-marks.js` contains the matching original inventory marks. All rights reserved by the project owner.
