# Cut and Coppice · Fieldworks 19

Twenty original Crownreach land models with matching item marks open the Mining, Quarrying and Forestry collection. Search the Harbour Register by name or select the collection to inspect a model on a parcel. The backup's standalone `extraction-gallery.html` shows the models without signing in. The GLBs use one draw each and range from 120 to 1,432 triangles.

| Region | Models |
| --- | --- |
| Tern March | Willow pollard stool, tidal shingle bank, timber measuring dogs, quarry winding whim, quarry team manger |
| Ochre March | Fennec salt hods, survey alidade, gypsum rose seam, quarry tip skip, shade-screen grader |
| Rainward Weald | Rattan gatherer, river clay cut, buttress cutting deck, suspended forest litter, forked resin tap |
| White Reach | Slate leaf face, driftwood haul sledge, frost-vein adit, ice-core auger, turf scree shelter |

## On the board

At Fennec Pans, each full basket on the salt stand represents one available public lot. The stand can hold two. Two captains see the same stand. Booking a shipment and learning who booked it are separate events. Only the carrier sees their private order and payment. The other nineteen models are available for developer parcel previews and their marks for item editing.

In the paired replay, leaving the lot at Fennec kept one basket full at Tide 5. Loading it left both baskets empty at the same tide and camera. After restart the carrier received five credits at Tide 8, and the second captain saw one replenished lot. The stored world bytes matched across read-only inspection. The fixture uses the packaged local Worker, synthetic captains and the existing settlement rules.

## Reproduce

- `node art/fieldworks-19/models.mjs` rebuilds the indexed GLBs and SVGs.
- `node tests/buyers-quay-trade.mjs --extraction` runs the matched Fennec booking and cold-return path.
- `node tests/pilotage-browser.mjs --extraction` checks the register and ordinary board on desktop and 390 px Chromium emulation.
- `node art/fieldworks-02/proof.mjs --extraction` renders the contact sheet and standalone model portraits.
- `python tests/fieldworks-package-size.py --base 0a0acc1 --gate-v12` compares the locally built package with v17.

Position and normal values for these twenty models are rounded on a 1/1024 grid before the source exports are hashed. The compact pack decodes to the exact original files. The normalized archive is 2,756,400 bytes, up 49,457 from v17. Its 3,828 bytes of headroom are measured against a previous accepted archive. Native deployment and physical-phone performance have separate verification requirements.

The manifest records the authoring files, provenance, region, role, ground footprint, bounds, triangle count and SHA-256 for each export. The remaining thirty places in the category are open. A next playable candidate is a Rainward gathering rack if public raw-bast stock can be carried into the board independently of finished rope.
