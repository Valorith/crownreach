# Fieldworks 15 · The Civic Commons

Twenty original model and icon pairs start the Civic Services and Governance shelf. Each region contributes five. The Harbour Register contains 304 model entries and 366 selectable marks after this batch. Each new model has a grounded origin, one rendered mesh, an immutable model digest and its own SVG. Combined geometry is 9,830 triangles and 492,580 bytes of original GLB.

| Region | Civic specimens |
|---|---|
| Tern March | Towpath call bell, breakwater rescue locker, lamplighters' depot, quayside reading room, harbour hearing lodge |
| Rainward Weald | Reed-slate school, canebrake aid post, spring-spout kiosk, screened privy block, ward letter dovecote |
| White Reach | Pass rescue litter, municipal snowplough, public boundary relief map, hearth relief stove, ward roundtable |
| Ochre March | Witness hearing dais, deed scroll archive, ash-vault latrine, geometry court school, water-share clepsydra |

## See the public call

On Reedbank's damaged landing the quiet bronze bell hangs beneath its green roof. When a held carrier chooses the existing public tow signal, a pennant rises on the same frame. The wide wooden sill rests across the old pier. The game's existing market inspector opens if a captain selects the bell. The signal alone offers no credit and promises no repair. The other 19 models are editor specimens; placing their previews grants no service or resources.

The same camera and Tide 22 are used for the quiet and raised captures. The earlier tall signal post obscured the bell on a 390 px viewport, so the same public request now has one marker. The bell adds 204 quiet or 216 raised triangles in the existing settlement batch. Geometry changes on the existing state update, without an animation timer.

## Reproduce locally

Build with `node scripts/build-site-world.mjs`. These checks use synthetic identities and disposable storage.

- `node tests/buyers-quay-trade.mjs --civic` exercises the public hoist through the real player UI, with a separate observer, sealed repair, cold reopen and both outcomes. The carrier receives five credits at Tide 23 with repair, or Tide 26 unaided. The unaided signal expires at Tide 25. The observer sees the request but cannot read the repair order or receipt. Keyboard, mouse and 390 px reduced-motion touch selections opened the real market. Inspecting produced zero orders.
- `node tests/pilotage-browser.mjs --commons` checks all 20 developer assets and their icons against their source digests. At 24 and 32 px each icon had a distinct alpha mask, including without color. The least-inked marks occupied 218 and 395 pixels respectively. Ordinary 3D startup fetched zero catalog GLBs. Authentication checks here use synthetic Google subjects.
- `node tests/harbour-browser.mjs`, `node tests/harbour-release.mjs` and `node tests/site-world-release.mjs` cover the working Register, pinned item editions, regular-player denial and the two-captain shared world. `node --test world/fishery.test.mjs` exercises 19 existing rules.
- `node art/fieldworks-15/models.mjs` rebuilds all original GLBs and marks. The source archive includes the licensed Three.js files it needs. `node art/fieldworks-02/proof.mjs --commons` renders the contact sheet in Chrome. After extraction, open the portable civic gallery for a searchable model shelf.
- [Delivery measurements and remaining hosted checks](DELIVERY.md)

The browser runs used Windows desktop Chrome and emulated narrow touch. Physical phone readability and unaided discovery by a new human player remain unmeasured. No hosted account was used.
