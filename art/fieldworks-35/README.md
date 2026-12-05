# Camp and castle yard

Fieldworks 35 adds twenty original model and icon pairs to Land Military and Fortifications. The earlier watch horn caller, muster drum, hill standard and picket shelter bring the running count to 24 of 50. In the developer Harbour Register, choose **Land military and fortifications** and search for **fieldworks-35**. Open a miniature's board preview to see it at game scale. All twenty are private art specimens.

| Region | Five new pieces |
|---|---|
| Tern March | Shell-crown turret, gull lantern warden, tabard folding chest, curved shell-wall return, muster boot scraper |
| Ochre March | Sunstep yard gate, sun-mask rollkeeper, shade-jar arcade, bobbin practice doll, crescent saddle corral |
| Rainward Weald | Frog-eave watchbox, turtle-mantle page, sling-cot bay, reed pace hoops, heron cloak stand |
| White Reach | Snowhood wall elbow, owl gate finial, felt muster bear, winter rollcall board, mitten warming wheel |

The watchyard has rounded masonry, uniform and supply fittings, and unarmed characters. A player can recognize the Ochre entry by the opening between its stepped piers and the Rainward cot by the hanging fabric between its two end posts. At district distance, the owl's plinth reads more clearly than its facial details.

## Reproduce the shelf

Use the project's installed Node and Three.js dependencies.

```sh
node art/fieldworks-35/models.mjs
node art/fieldworks-02/proof.mjs --watchyard
node scripts/build-site-world.mjs
node tests/pilotage-browser.mjs --watchyard
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
node tests/buyers-quay-trade.mjs --scene-placement
```

The model and icon sources, stable IDs, placeability, regions and original-file digests are recorded in the manifest. All twenty meshes fit one parcel, with one draw each and 520–1,372 triangles. Distinct icon shape masks numbered 20 at both 24 and 32 CSS pixels. A developer opened a representative model from each biome on the shared preview parcel at 1,180 and 390 px. All eight ground gaps measured zero, each footprint stayed on the parcel, and ground selection survived a chart round trip. Separate clicks and taps next to the turret selected a neighboring parcel on both layouts.

The ordinary-board run visited six locations across four biomes at normal, close and overview distances on 1,120 and 390 px layouts. The coast approach had zero intrusions in 660 samples per width. Eight cottage roof faces had zero blocked samples from the game camera in 168 tests per width. These checks used desktop Chrome and emulated touch. The ordinary account fetched zero catalog meshes at startup and was denied all 1,596 protected original-file URLs in the exact local Worker. The v25 save reopened on the candidate and again on rollback with the same charter, private order, stock and serialized world.

The 13-file candidate archive is 3,554,372 bytes, SHA-256 `a85ec74dbc9c0a7e4eabe863556c6b4dc56be3e8210136c10d1d11645da67db8`. Its Worker is 7,772,105 bytes. Repacking both builds identically measures an increase of 45,966 compressed bytes from v25.
