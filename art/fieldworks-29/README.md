# Fieldworks 29 · Flora and Wildlife

In the local Harbour Register, open **Asset cabinet → Show → Flora and wildlife**. Choose **View on board** for the parcel preview. The same marks are available in the item editor. The private review folder includes a standalone gallery with all twenty models rendered next to their icons.

| Region | Wildlife | Plants and habitat |
|---|---|---|
| Tern March | Cliff puffin, tidepool crab | Cliff thrift, blue sea holly, bladderwrack fan |
| Ochre March | Dune jerboa, sunplate tortoise, fancrest hoopoe | Ochre aloe, redwand ocotillo |
| Rainward Weald | Canopy hornbill, raincup tree frog | Copper fiddleheads, rainbell pitchers, amber bracket log |
| White Reach | Snowshoe hare, tundra muskox, winter ptarmigan | Wind-combed cottongrass, purple cushion saxifrage |

The batch contains ten animals, nine plants and one fallen-log fungus study. The models are static developer specimens. The ordinary world has no species population or spawn state for these subjects. Each model has one vertex-colored mesh, a grounded origin, a one-parcel footprint and 570–2,240 triangles. The standalone gallery frames each specimen independently for inspection. The board portraits show its actual editor scale.

## Verification

From the existing checkout and locked dependencies:

```text
node art/fieldworks-29/models.mjs
node scripts/build-site-world.mjs
node art/fieldworks-02/proof.mjs --wildlife
node tests/pilotage-browser.mjs --wildlife
node tests/kingshollow-views.mjs --inspector
node tests/catalog-media-roundtrip.mjs
node tests/site-world-release.mjs
python tests/fieldworks-package-size.py --base 50d6e717 --rejoin-baseline --local-archive outputs/fieldworks-29/flora-final.local-qa.tgz --report outputs/fieldworks-29/package-results.json
```

At 1180 and 390 CSS pixels, the puffin's mesh base met the rendered terrain at the parcel anchor with zero measured gap. All four footprint corners hit Alder Weald (35). A real mouse click or emulated touch beside the puffin selected Alder Weald, and switching to the chart and back retained it. The inspector regression separately exercised all three Kingshollow passage ground samples and a neighbouring tile. Four specimens spanning the biomes were opened on the actual board at both widths. The gallery rendered all twenty. Browser QA used local synthetic identities and Chromium; human recognition and physical-device behavior remain unmeasured.

All 20 icon alpha silhouettes differed at each of 24 and 32 px. The ordinary captain fetched zero private catalog assets on startup and was denied all 1,296 private media requests. The Worker preserved a v22 charter, its private pending order, regional stock and world revision through candidate and rollback reads. The matched local 13-file package grew by 91,182 compressed bytes from v22, reaching 3,164,303 bytes. The raw Worker is 6,920,284 bytes. Hosted acceptance is a separate release check.

All geometry and marks are original Crownreach artwork. Editable sources, exported pairs and their SHA-256 digests are identified in the manifest.
