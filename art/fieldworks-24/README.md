# Headworks

Fieldworks 24 completes the 50-pair Civil Engineering and Waterworks shelf. The two earlier land pieces and twenty Watercourses pieces keep their original IDs and media. The 28 additions put seven new models in each biome. Each has a hand-drawn item mark, one vertex-painted draw and a single grounded parcel. The widest model spans 0.925 parcel units. Triangle counts range from 84 to 1,200.

| Region | Examples | Form to look for |
| --- | --- | --- |
| Tern March | Balance-beam footbridge, estuary drainage screw, mitre lock leaves | Raised plank under a counterweight, exposed spiral, paired angled gates |
| Ochre March | Dew mesh trap, twin-arch watercourse, jug-rim noria | Suspended net, open masonry arches, bucketed irrigation wheel |
| Rainward Weald | Twin-float boardwalk, living fascine mat, high-water refuge step | Low floating deck, rooted bank mattress, raised dry landing |
| White Reach | Snow-shed crossing, raised thaw tank, insulated intake hatch | Sloping covered walk, elevated tapered tank, hinged access cover |

Open **waterworks-gallery.html** in the backup folder to search all 50 by name, region or ID. **waterworks-marks.png** shows both small print sizes. The game-ready ZIP contains the 28 new GLBs, matching SVGs, a searchable offline index and the original-file hashes. Extract the editable ZIP, then run `node art/fieldworks-24/models.mjs` with Node 24 to regenerate the batch offline. The models can be inspected on a parcel through the developer Harbour Register. Their marks are selectable for item definitions.

## Tamarisk

The ordinary game uses the existing forked brine float. At tide 14 the undrawn cistern shows its impounded brine and collar. In the matched branch, two legal Fennec bookings cause the reserve to be released. Only the rod stays. The browser photographs in **tamarisk-comparison.html** use the same pose for both states at each width. A separate tide-10 freight branch shows the dray beside the cistern in **pans-close-390.png**.

The original fill transform moved the collar bore 0.04418 board units off the sounding rod at quarter fill. The tapered surface now scales around the rod. In 101 poses, conservative minimum clearance was 0.01686 to the rod, 0.00214 to its graduation bars and 0.03230 to the inner rim. The cart body cleared the outside rim by at least 0.86742 along the measured axis over its route. This sweep uses an off-scene copy of the actual cart. The separate freight fixture checks the visible cart and surface hits with mouse, keyboard and emulated touch. The closest ground probes were 0.00358–0.00581 board units above the surface.

The settled float occupied 47 × 53 CSS px close and 11 × 13 at district scale on 1120 px desktop. At 390 px it occupied 40 × 46 and 10 × 12. We verified float and neighboring-landmark selections across the chart switch, zero inspection submissions and a private pending build. Human recognition and physical phone performance remain unmeasured.

## Reproduce locally

```text
node art/fieldworks-24/models.mjs
node scripts/build-site-world.mjs
node art/fieldworks-02/proof.mjs --headworks
node tests/pilotage-browser.mjs --headworks
node tests/buyers-quay-trade.mjs --waterworks --headworks
node tests/buyers-quay-trade.mjs --road-train --headworks
node tests/catalog-media-roundtrip.mjs
node --test world/regional-trade.test.mjs
```

The package report records the raw Worker and native archive identities. The local upgrade and rollback check uses the v19 package, a saved charter and a pending private order. It compares the serialized world and revision in all three reads. The asset backup contains artwork and evidence only. Hosted acceptance remains a separate release check.
