# The Shared Soundings

The local flagship is one continuing world. The Pearl Narrows are its first region, and the Ochre March opens directly east of Galehaven. A captain returns to a capital, an estate and the public history of their house. Other players can contest outer holdings, interrupt supply and change who controls a scarce coast. Service seals commemorate productive tides. They do not buy military power. The existing match game remains available as a sandbox, with separate saves.

For a reproducible 56-tide contest between an established crown, two merchant charters and the NPCs, run `npm.cmd run world:play:competition`. The [campaign report](COMPETITION.md) compares gross receipts, spendable balances, connected holdings and flood recovery.

For a fresh, disposable table on one laptop, run `npm.cmd run world:playtest`. The [two-captain playtest sheet](LOCAL-PLAYTEST.md) covers opening the two profiles, the ten-minute session, returning, stopping and resetting.

## Booking rose salt

At Rose Steps or Fennec Pans, the slatted crate shows how many loads the pan can supply. The hand and coin show Galehaven's current bid. Select **Ridge** or **Barge** to compare the forecast arrival and any hold at the crossing. **Confirm booking** files the voyage for the next tide. Its seal shows the exact trade credit and stores due if the cargo loads. The return arrow discards the quote. A filed voyage can still be withdrawn before the tide.

Another captain can take the last load. If stock or terms change while the ticket is open, review the new quote. The arrival receipt shows the price actually credited. These controls also work in the market logbook.

## Reedbank and Amber Dye Gardens

The bend at Galehaven (tile 8) opens a cart lane onto the adjoining productive estate, Amber Dye Gardens (tile 48), after its first paid salt delivery. From the smokehouse choose **Visit Amber Dye Gardens**, or select the estate on the map. **Build drying floor** uses one order, one store, and one earned trade credit. After two paid deliveries, **Roof the salt loft** upgrades that floor for one store and two credits. Each completed stage adds one rack at Galehaven for every carrier. The market's purse, bids, consumption and towpath closures still govern whether a load can sell.

A captain can commission either stage without owning the estate. The field, territorial granary and ownership marker keep separate places. Unresolved plans and balances belong to the filing captain. The finished floor, roof, road and rack capacity are public. If two captains bid on the same stage, only the winning order spends supplies. Older worlds retain their settlement progress and begin with no optional upland works.

## Follow freight on the strategic chart

Choose **Strategic overview** to see the four regions. Select a region name to zoom to its working quay, yard or loom. Once your own freight has loaded, the wide chart instead traces its remaining course. The crate is the present position, the arrow points along the journey, and the dark destination ticket gives the expected arrival tide. Select the ticket to inspect the receiver. An amber warning marks a delayed crossing or a threatened landing. **Show regions** and **Track freight** switch between the two views. Without WebGL, the same shipment and warning open their desks from the logbook.

If 3D graphics pause during play, the ledger still accepts orders. When graphics recover, **Return to 3D coast** reopens the same selection. You can finish the voyage in the ledger while the map is unavailable.

## Read the Alder crest from the ferry

When the tide clock forecasts the Alder crest, select its wave button or the ferry on the coast. **Rose salt** shows the loading cost against your own stores and credit plus Galehaven’s current bid. **Ferry hawser** shows the cost of raising both timber loads from a staged coil, the early opening, and when the river clears by itself. The public crossing serves supply and relief packets. Either ticket opens its normal desk, where you choose whether to file. The logbook has the same comparison when WebGL is unavailable.

## Finding a foothold on the four-region atlas

With Node 24, run `npm.cmd run world:play` and open `http://127.0.0.1:4188`. The old `world:jungle` command is an alias. After founding a crown or a free merchant, **Harbour bearings** charts an affordable local landing and a real freight opportunity when available. Reopen it with **Find a foothold** or **Fishery stamp** at the foot of the map. **Regions** unfolds the full index at any time.

Galehaven's smokehouse stamps the carrier of imported salt when it cures a catch. Marsh Net Loft stamps the carrier of northern pitch when a net made with that pitch actually fishes. Local brine and stocks predating the upgrade have no carrier. A captain holds one stamp, renewed by further work and valid for an award up to eight tides after the work. At the net loft, file that stamp and one trade credit for four tides of access. Filing uses the normal order slot. Contested applications rotate by seat after the previous winner. The winner spends the credit and stamp. Other applicants retain both unless their stamp expires.

The net loft flies a hollow hoop for an open berth and a swallowtail for a held berth. Crossed blades mean the pier and hill have different holders. Open **i** beside the loft to inspect who holds each, the term and qualifying work. **Land** charts a legal landing and opens the usual crew order. The outgoing captain sees whether losing the pier actually cuts supply.

The working pier provides a paid approach to **Marsh Fell**. Send a crew on a later tide to take the hill under the usual territorial rules. The pier can supply the hill and holdings linked through it while you hold the berth. The outgoing crew supplies its final working interval. When the berth expires you retain title, but an isolated hill loses that supply. A rival still needs to land and win. Heather League charters the same funded cutter, supplies fishing nets, and can use that opportunity against a player. Growing from your home or another harbour remains available.

### Replaying the local candidate

Run `npm.cmd run world:play:browser -- --capture` for two fresh Chrome profiles and a real-clock contest. It starts the normal game process twice against its own temporary SQLite database and removes that database afterward. The shorter `npm.cmd run world:play:browser -- --crown` check settles a keyboard-filed local landing and reopens the same charter in the WebGL-disabled ledger. Both checks use 12-second tides for a new table. The regular campaign uses six-hour tides. `CROWNREACH_WORLD_DIR` can separate local saves and `CROWNREACH_WORLD_PORT` selects the loopback port. A saved deadline and pace survive reopening. Opening the unified atlas catches up outstanding tides before enabling working-berth rules. Old goods, charters and pending books survive.

### Gate for a hosted world

The local preview now rehearses an empty-database restore, missed and duplicated timer callbacks with every browser closed, and same-subject sign-in to the restored charter. Run `npm.cmd run world:preview:rehearse -- --capture`. See [the private preview runbook](preview/README.md) for the archive boundary and exact procedure.

A hosted trial still requires an approved private Site and separate world database, real preview identity verification on its HTTPS origin, and an independently authorized hosted timer with a demonstrated cutoff, replay and recovery. Before any player data moves, rehearse a trusted export and empty-database restore at the intended scale under a write cutoff, with the matching binary for rollback. The Node pilot's browser cookies supply no verified online identity. The public match database and historical clock trial are separate from this world.

## Commissioning raincord in the Rainward Weald

`npm.cmd run world:jungle` opens the western watershed on the same local save. After outstanding tides settle, the operator adds Crownleaf Loomhouse, Sedge House, the Heron Sill gauge, Kingfisher Bend and the rope stage beside the existing Alder ferry.

At either house, commission a **hand lay** for one store and one bast bundle, or a **paired lay** for two of each. The jobs take one or two additional tides and yield one or two hawsers. Each house has one working loom and staging for two charters. A finished job can wait six more tides. Uncollected fibre returns to the local stock up to its capacity. Filing a commission and dispatching its cargo use separate orders. Another carrier can contest the loom or the two spaces at Alder. Accepted cargo reserves its receiving space.

From the normal four-region harbour, open **Regions → Rainward**, commission a hand lay at Crownleaf, then select **Sill routes**. The white heron stands over a marked gauge. At low water, a ridge of shingle connects the loom steps to the mooring posts. One store hires a carrier for a single coil across that ridge. The loaded lighter reaches Alder on the following tide. The fee is charged only if the shipment wins a place on the rack. Sedge House and paired loads use the water routes.

Watch the **boarding tide**. You can book tomorrow's flood canoe while the stones are still dry. Conversely, on the last high tide you can book a carrier for the falling water. The two route buttons show the earliest arrival for your coils. A dash means that the load, its origin, or its collection deadline rules out that passage. To send a larger load through low water, return to the loom and select **Reed ferries**.

**Flood chute** opens only when high water covers the gravel sill at boarding. Its canoe arrives the following tide. **Reed ferries** take two stages, via Kingfisher Bend, at any water level. Each delivered coil earns two trade credits and remains on the physical rack. At a forecast Alder flood, **Rig twin lift** uses one delivered hawser and three stores to lift both timbers. With two conventional orders, captains can reopen the ferry for two stores per timber. If another tender lifts the first timber, a twin tender spends only the ordinary two stores for the remaining timber and preserves the cord. The natural reopening still happens if nobody repairs the crossing.

Run `npm.cmd run world:jungle:browser -- --film` for the real workshop-to-ferry playthrough, or use `--worker` for an isolated local D1 restart.

## Winter work in the White Reach

Start the local three-region world with `npm.cmd run world:arctic`. The north fills 26 new land hexes across the strait from Marsh Fell. Cairnwick renders rimepine pitch from its snow-pine yard every four tides. Amber Strand salvages pitchwood on two breakup tides in nine. Each depot holds at most two kegs. Select **White Reach**, tap a yard and compare the two arrival tides before filing.

In newly opened White Reach yards, you can change passage after loading. Select your loaded sled at its yard during a breakup delay. **Lee cutter** shows the earlier arrival and lower fee. Confirm to spend your next order moving the keg to Warden Steps. Your spent provision stays with the sled crew, and your reserved catch share travels with the keg. Leave the sled where it is to keep the higher fee and your order. A cutter booked directly needs no provision.

On the four-region chart (`npm.cmd run world:play`), open **Regions → White Reach**. Choose **Compare crossings** at either yard, or select Blue Gate on the chart. Follow the paired sled tracks toward Marsh Fell or the buoyed passage past the timber steps and the bell on Bell Skerry. A raised boom marks firm ice. Two pennants mean a newly booked sled will miss the last crossing even though the ice still holds. At breakup the boom bars the road and the tracks separate onto drifting floes.

The two tide numbers are arrival forecasts for loading at your selected yard. A sled filed on tide 6 crosses on 8 and arrives on 9, even as the road breaks up behind it. One filed on tide 7 waits for tide 14 and arrives on 15. In that window, paying your way with work aboard the cutter gives an earlier arrival but a smaller fee. Select a course, then **Crew** or **Outfit** to file it. The yard button returns to the source. The engraved chart offers the same comparison and booking.

| Course | Terms | Passage |
|---|---|---|
| Ice runners | Outfit the sled with one store. The loft reserves two credits for delivery. | Two stages. The crew waits safely at the source during breakup, then crosses to Blue Gate. |
| Lee cutter | Crew a berth for one delivery credit. The cooperative covers provisions. | Three stages via Warden Steps and Bell Skerry. The sheltered water stays navigable when the ice road opens into a lead. |

A keg occupies your shared freight capacity. The net loft can commit two receiving berths across shipments underway and kegs on the pier. It reserves the fee on pickup and pays on delivery. On even tides the loft turns a keg into two tarred nets when its rack has room. The off-cycle fishery can spend one net and one Galehaven salt to smoke an extra catch every third tide. The existing fishery and local brine still operate. The loft’s rack, works ledger and public cured-fish tally show those outcomes, while another player’s tender stays private.

The local operator switch adds the region after overdue tides settle. Existing charters, pending orders, cargo and clocks carry forward. Both the SQLite entry point and isolated D1 emulator consume the same rules. `npm.cmd run world:arctic:browser -- --film` plays both courses and records the cutter run. Add `--worker` instead of `--film` for the isolated D1 playthrough.

## From the Pearl Narrows to the Ochre March

From this checkout run `npm.cmd run world:regions` on Node 24, then open [the local world](http://127.0.0.1:4188). This starts the relief server with the regional extension enabled on its existing save. Use one server on that port. A fresh save starts at tide 4. On an existing save, overdue coastal tides settle under the existing rules before the inland markets open. The database, cookie, charters, coastal hex IDs, pending orders and journal stay in place. Once opened, the region lives in the saved world.

Select **Ochre March** or a stamped station on the 3D chart. The two salt pans replenish independently. Filing bids for one load costs two on successful loading. Your trade account pays first, then stores. Choose the ridge for two road stages, or the well road for two caravan stages and a final sea passage. A dust wall shuts the exposed pass for three tides out of eight. Compare the quoted arrival tides before filing. Both routes draw on the same carrying capacity as a coastal relief packet. The trade slip remains accessible in the ledger if WebGL is unavailable.

After a sale, visit the pan you want as a fallback and choose **Hire factor** between voyages. Filing the mandate takes your order for that tide and costs one earned trade credit. For the next six tides, bid at the other pan as usual. If it sells out, your factor can load one spare lot on the same course after all direct bidders at the alternate pan have been served. Successful loading still costs two. An ordinary win or two sold-out pans leaves the mandate available until expiry. A bronze balance beside the factor’s tent marks the arrangement on your chart.

Galehaven's smokehouse buys salt from a finite till. Empty racks pay up to five. Each load in stock reduces the next bid. Every third tide the smokehouse can cure a fish lot using one salt, freeing rack space and recovering three till coins. Local brine adds a substitute load every tenth tide. The yard can hold four loads, the till twelve, and your trading account eight. A full yard, empty till or full account can delay settlement. Partial credit at the account ceiling is shown on the receipt. Trade credit can finance another voyage or be drawn by order into free treasury space. Coastal landing and relief orders continue on the same clock.

In the 3D view, choose a stop on a loaded caravan’s route strip to watch the next tide there. Sirocco Slip shows the lighter taking the panniers. Galehaven shows the cargo coming ashore. Run `npm.cmd run world:regions:browser -- --film` to record the complete voyage with the test clock.

The March adds 54 sculpted terrain cells and five inland/transfer stations serving an existing coastal buyer. Territorial holdings and conquest still use the 120 coast hexes. The region catalogue supplies site identities, routes, goods, production periods, market parameters and weather windows. New biomes need authored geography, art and tested economics. Arctic and jungle regions have yet to be built.

## Tile sheds and the charter purse

Goods have no global pool. Every unit lies in the shed of one tile, and the chart shows it only on that tile's card. Each tide, every tile on your supply line lays one unit of its own produce into its own shed: fish at a Reach or Roads, nets at a Watch, bast on the Downs, timber in the Weald and a keg on the Terraces. A bare Fell yields nothing, a tile exposed to the surge gathers nothing unless you shelter, and a full shed takes no more. A shed holds 6 units, your home harbour 12.

Coin is the one global balance. It is counted in silver and 100 silver make 1 gold, so the purse on the deck reads as gold and silver and rolls over by itself. A new charter opens with 20 silver. Select a held tile, open its shed and **Haul** to cart one kind of goods to your home harbour for 5 silver, whatever the load. At the harbour, **Sell** pays for each unit: 5 silver for fish and bast, 10 for nets and timber, 25 for an estate keg. **Add shelves** widens one shed by 6 for 1, 2 and then 3 gold. Carters and joiners only reach tiles on your supply line. The coins on the deck open the harbour market and list the sheds with goods waiting.

Ledger work settles at once and never touches the sealed order, your stores or upkeep. Storage belongs to the tile: a holding that lapses or is taken keeps its goods for whoever holds it next. A merchant on a shared quay keeps a private berth locker that moves with its mooring. Another captain never sees your sheds or your purse.

The rules live in `world/inventory.mjs`; `npm.cmd test` runs `tests/inventory.test.mjs`. The additions are plain fields on the saved world (`storage` and each charter's `coin`, in silver), so an existing world picks them up at its next tide without a migration.

## Markets

Select a tile you hold on your supply line and choose **Raise a market** in its shed panel (1 gold 50 silver). The market belongs to the tile, shows as a striped stall on the board, and is open to every charter. Open it from the tile's card, or from the market list in your harbour shed panel.

- **Sell**: pick a shed, a good, a quantity and a price for each. The goods leave the shed for a stall; the receipt shows what buyers pay, the holder's cut, the carriage and what you receive. A market holds up to 24 stalls and one charter keeps at most 6 of them; more of a good at a price you already ask joins that stall.
- **Buy**: stalls can be narrowed by good or searched by good or seller. The buyer pays the asking price. The seller is paid at once, less 10% that goes to whoever holds the market tile at that moment (rounded to the nearest silver; nothing is taken when the holder sells in their own market or the tile has no holder).
- **Your pile**: what you buy, or a stall you clear, waits in a private pile at the market. It is not yours to use until it is carried to one of your own sheds with room.

Carriage between a shed and a market is by carter (5 silver a load, to or from any shed on your supply line) or, when the market stands on a waterside tile, by boat (3 silver a load, between the market and any of your waterside sheds, supply line or not). Waterside tiles are harbours, fishing grounds and estates. The holder moves goods between the market and that tile's own shed for nothing.

Computer-run charters open **house markets** at random on their own producing land (at most one each; each tide a charter without one has roughly a one-in-three chance). A house market stocks stalls from its charter's sheds and posts a bid for every good, up to 6 units of each per trading day (4 tides). Its asking and bid prices are redrawn each trading day around the harbour factor's price, so a house may pay more or less than your factor.

Every list whose length the game does not fix (stalls, piles, shed and goods pickers, the shed panel's goods, sheds and markets) is paged. Market state is one more plain field on the saved world (`markets`), with rules in `world/inventory.mjs` and tests in `tests/inventory.test.mjs`.

## Sailing the 3D coast

Run `npm.cmd run world:relief` and open `http://127.0.0.1:4188`. Choose **Found a kingdom** and select a crown or free merchant. The full-bleed view reads the same private chart used by the logbook. Select an outlined landing, choose one to three crew and file. A completed claim brings the shore company onto the confirmed holding. Find relief sailings at receiving ports. Detailed manifests, route comparisons, standing policies and exchange warrants are available through the book button.

Drag or pinch the sea, use the zoom controls, or use the telescope to pull back while keeping your selected object. On the canvas, arrow keys move selection, plus/minus zoom, Home returns to the harbour and Escape clears selection. The harbour medallion selects your vessel or company. The surge icon beside the tide locates Alder's works during flood season. The ferry receipt shows the timber already accepted and when a fully funded crossing can reopen. Two loads are needed. A captain can send one each tide, or two charters can coordinate.

Select the cutter or a receiving harbour’s stamped sign to see its funded relief sailings. Pick a receiver and compare **Outer** and **Sheltered** by arrival tide. The crosshair frames the actual course. **File sailing** commits the order for the next tide. The commissioner can fill a competing tender first. Once a crate loads, **Locate cargo** centres its model. The quay symbol lets you watch the delivery beside its destination. Your receipt shows the stores actually credited and service seals earned. The strategic telescope fits the coast while keeping your selected object as a small nameplate. Activate its arrow to open orders in place.

Run `npm.cmd run world:packet-deck -- --capture --profile` to reproduce this voyage with desktop and phone Chrome on disposable SQLite. Run `npm.cmd run world:packet-deck -- --worker` for the same voyage on local D1 with a fresh signed-in fixture profile after restart. All capture files for the packet voyage go under `outputs/packet-at-sea/after`. Use `npm.cmd run world:bridge -- --ferry-views` for the compact ferry comparison in that same folder.

Original CPU-generated terrain and miniature meshes render in Three.js with an orthographic WebGL2 camera, real depth, directional shadows and ray picking. The terrain surface and props carry authoritative hex IDs. The shader builds its shoals from those same coordinates. Reduced motion snaps the camera, keeps weather and ship poses still, and displays the new unit or ferry state immediately. If WebGL cannot start, the engraved chart remains playable.

Run `npm.cmd run world:bridge -- --capture` for the two camera scales, physical timber repair, recorded viewport, cold restart and phone flow on disposable SQLite. Recording uses an existing Playwright FFmpeg binary or `FFMPEG_PATH`; omit `--capture` to run without an encoder. Run `npm.cmd run world:preview:browser -- --bridge` to play the two-charter repair against isolated local D1.

## Sailing under exchange warrant

On a new revision 6 coast, deliver two ordinary relief crates to earn the permanent packet licence. Your latest ordinary delivery then endorses one warrant for the other company. Open the relief manifest and choose an ordinary sailing for one store, or spend the warrant and two stores to seal the crate to the selected course and destination. Both draw on the same three-store pledge. A sealed crate cannot divert or renew the warrant. Losing or cancelling a tender costs nothing.

When both kinds file for the same berth, the opposite of the last awarded kind has precedence. The first contested award defaults to ordinary. When only one kind files it can take the berth. Existing camp waiting and charter rotation apply within each kind. Earlier saved coasts keep their rules.

## Displaced companies and the camp register

New revision 5 relief coasts can keep trading after an occupier takes Pearl Light and Reed Yards. Pearl Company can establish Meridian Light by a normal landing from its capital. Heather League can use Slate Downs while it holds that approach from Evensong. The atlas marks the receiving camps with tents. When its region surges, a displaced company consumes a stored ration first. With no ration, it can pledge three treasury stores for one physical Spice Gardens crate if it holds its camp, can afford the pledge and has no other outstanding job. A delivery fills one ration slot. A full purse can limit the carrier’s payout.

Open **Relief chart**, select a camp in the berth register, and compare the sea lane with the Saltglass pack road. One store and the current order load a crate. Both courses follow charted hexes around the occupied quays. Each quote identifies its approach: Heather Roads for Slate, South Stair or Saltglass for Meridian. The approach must be neutral, the carrier’s, or the issuer’s when crossed. The issuer must still hold the landing when the crate reaches it. A blocked convoy waits at its actual waypoint. On the second blocked attempt it unloads there, losing the job and its pay. One diversion can salvage the cargo if another funded call is reachable.

Successful delivery can earn three-tide harbour articles for Heather Watch or Keelbreaker Head. Signing costs two stores and a tide order; the carrier must still land there and defend it. The original anchorages stay closed under occupation. For a contested camp berth, a captain who lost the last award and refiles keeps priority over new tenders. Equal waits use rotating charter order. Diverting to an open camp enters the same register as a new loading. A group can still earn a larger share by fielding multiple active charters.

Run `npm.cmd run world:preview:browser -- --camp --capture-camp` for a disposable local D1 coast restored at tide 25 from legal orders, then a fresh merchant's real sailing, return and landing. Existing worlds keep their saved rule version.

## Flood season on the Alder

Relief coasts from revision 4 onward forecast the spring flood three tides before the crest. The first warning appears at tide 12. The surge at tide 15 washes out the Pearl Roads landing used by the Alder supply ferry and by sheltered packets on the Pearl ferry stretch. Other sheltered stretches continue operating. The next spring crest is tide 51. The map and voyage quote use the crossing available for the next settlement.

* **Hold or reroute.** Keep the depot supplied overland through Cairn Roads if you can hold the road. A captain can keep a crate safely at its waypoint, choose an unaffected origin, or use the normal once-per-voyage diversion onto outer waters where available. The manifest accounts for the crossing, swell and already accepted repairs.
* **Rebuild.** Any charter can tender one timber load for two stores and its tide order. The yard needs two loads total, from one charter on successive tides or different charters together. Completion reopens the crossing on the next settlement after the work and never on the crest itself. Surplus tenders cost nothing. The work pays no bounty or seals and the schedule assumes only accepted loads.
* **Wait it out.** Without timber the ferry reopens five tides after the crest. A single accepted load is spent and expires with that flood without moving the reopening date. A title survives the flood itself, but losing supply can leave a remote holding open to a rival. Ordinary relief commerce still requires an actual crate and an NPC-funded commission.

Run `npm.cmd run world:browser -- --flood` for a self-contained two-profile scenario with disposable SQLite, or `npm.cmd run world:preview:browser -- --flood` to play through a local Worker/D1 restart. Persisted earlier worlds keep their original ferry and shipping rules.

## Earn passage beyond a blockade

On a newly founded Pearl Narrows relief coast, the **Pearl Company** can supply Alder Roads (C10) from Pearl Light. The **Heather League** can supply Heather Weald (I13) from Reed Yards. Each issuer posts relief commissions when its producers flood. Choose a sailing, deliver its crate, then decide whether to spend a second tide order and two stores on the harbour articles. The chart shows the closing tide before you sign. You can keep the relief pay and pass.

File while that delivery is your latest and at most two tides old. The issuer must still hold its station and capital at ratification. It will not sell an approach against its own holding. The next three settlement tides grant one additional approach. A landing made from the station adds one store to the normal fee and crew cost. Hold the anchorage to supply your adjoining holdings. The issuer and signatory observe a truce at that hex alone. Other realms can defend or take it as usual. Losing the station suspends passage. After expiry, you keep title but need your own route for supply. Each delivery can back one agreement. Realm size and score play no part.

Existing saved worlds retain their rules. Run `npm.cmd run world:browser -- --articles` for a self-contained fresh coast and an actual sailing, signature, landing and return in Chrome. The scenario uses a disposable local clock and database. Use `npm.cmd run world:preview:browser -- --articles` for the same flow in the local D1 preview.

## Play the private-preview Worker locally

Run `npm.cmd run world:preview -- --fixture-accounts` and open `http://127.0.0.1:4190`. Choose **Use a local test account**, then select the Cairn or Lantern captain. Each identity keeps its charter across browsers. Sign in to the same identity from an empty profile to resume. Synthetic sign-in is disabled without the flag. See the [private preview guide](preview/README.md) for account recovery, earlier saves and the separate hosted gate.

## Start a kingdom in the Pearl Narrows

Run `npm.cmd run world:relief` with Node 24 on Windows and open `http://127.0.0.1:4188`. A founding crown opens with a capital, a producing estate and six stores. A free merchant can open at the same time with four stores, a shared quay and access to freight. This leaves the founding capital and its estate available. A merchant can acquire land later, and a crown can sail relief cargo.

The tide note marks a projected landing or freight passage. **Plot** pencils it onto your own chart. **File** sends it for the listed tide. **Review order** opens the regular controls so you can revise before cutoff. **Fold note** leaves the board and all normal orders available. Return in the same browser to see a lost holding, a delivery or a supply interruption and plot a legal response. Real local tides are six hours apart.

The chart gives each of the six founding harbours its own waterfront silhouette. A shield marks a protected capital. Follow the knotted cord back to your capital to trace supply. A parted cord marks a holding that is still yours but cannot send stores. A notched rim marks known hostile reach, and crossed oars date a raid to the last settled tide. Select a tile to read its status and earliest known threat.

In the freight chart, the wave pennant sits at the entrance to the first crossing where swell will hold the selected packet. Its tide range is the wait before departure. Tap the pennant or open **Compare passages** below the chart to see both arrival tides for this cargo. Choose either passage to trace it on the map. **Review manifest** takes you to the filing controls. Previewing costs nothing. A filed sailing can be revised before cutoff. If that course avoids the hold, the pennant changes to **Bypass** and the arrival quote shows whether the detour actually saves time. The marks remain visible with reduced motion.

## Play the isolated pilot

From the Crownreach checkout on Windows with Node 24, run `npm.cmd run world:local`. Open `http://127.0.0.1:4186`. Found a kingdom, choose **Watch**, **Harvest** or **Shelter**, and optionally file a voyage. A second Chrome profile or private window can found another kingdom on the same sea. Reopen the original browser profile to return to its charter. The lab cookie belongs to this loopback app; its loss currently means losing browser access. Keep real players on the hosted match game until the pilot has account recovery.

Tides fall at 00:00, 06:00, 12:00 and 18:00 UTC. The chart displays the next tide in your timezone and forecasts the next two regional surges. A visit settles elapsed tides in batches of at most 24. The command `npm.cmd run world:tick` uses the exact same local database with the web server stopped. A second call at the same time advances zero additional tides. No process, task or schedule is installed by these commands.

Run `npm.cmd run world:test` for deterministic scenarios, SQLite restart and local D1 clock contention. Run `npm.cmd run world:browser` for two independent Chrome profiles and a cold server restart. These commands create disposable databases. The playable local world lives at `.crownreach/world-lab/soundings-v1.sqlite`. Its schema, cookie, entry point and port are separate from legacy rooms and hosted accounts.

## Entry when every capital is held

On either local chart, the next kingdom can take a **free-port charter** on the existing map. Choose a listed human port from the founding form. Each option shows nearby neutral landings and how many paid books are queued. The recommended quay favors available land, a short queue and productive terrain. An absent house keeps its name, history, capital and remaining land. A newcomer shares the quay and receives four working stores. It gains no original estate, title to the resident's capital, service seals or transfer from that house.

One voyage that relies on the shared quay can depart from that physical port each tide. Only a legal, affordable filing takes a place. Repeated joins, refreshes and revisions at the same quay retain the original identity and priority. Payment happens on departure. A changed target owner cancels the unspent order. After a landing, voyages available from a connected holding use ordinary independent routes. While landless, a captain can spend one store to move to another quay once per tide; it gives up its old reservation and keeps its founding date. A full, already-settled coast can also be contested after the normal two-tide protection window. A landless charter's purse tops out at six and earns no service for merely holding a mooring.

## Returning to the chart

After two or more tides away, the map compares the returning kingdom's holdings, supply links and service seals with its last recorded chart. It also shows a recent settled raid where one exists. A full net comparison covers the absence; detailed raid lookup covers up to the last 32 elapsed tides. Two numbered pins offer current legal choices. Selecting a pin prepares a draft; **Save tide orders** commits it. Refresh and background polls preserve a long-absence report until **Mark read** or a real order updates it. Old local saves establish a first checkpoint when seen and retain their existing bearer and seat. A visible returning browser settles a long backlog in successive batches of up to 24 tides. No scheduler is needed for this on-visit recovery.

Run `npm.cmd run world:browser -- --return` for the late landing and recovery through Chrome. Both this and `npm.cmd run world:test` use disposable worlds.

| Local test | Result |
| --- | --- |
| Two saturated charts after 35 tides | Newcomer admitted to each, took a first neutral holding, and unlocked an independent onward voyage. All incumbent titles and holdings were identical immediately before and after admission. |
| Queue pressure | With 43 paid books at Hearth, the first three distinct landings sailed on tides 5, 6 and 7. Forty later filers could not overtake the third. The other quay served its own ship. The forty books whose neutral target had changed were released without charge. |
| Retry and rejoin | 24 store retries and eight concurrent HTTP retries for a single issued identity each preserved one kingdom. Original bearer sessions also survived a database upgrade. These are local browser identities. |
| Overflow owner under raids | A free charter landed at Alder Weald. During 18 unattended tides Harvest kept it for three tides against three raids; Watch kept it for all 18 against 17 raids. A lost holding did not remove the charter or its right to try another coast. This single-site defense is particularly strong and needs a human matchup. |
| Forty tides away | Hearth lost Cairn Roads and Pearl Roads and earned 33 seals. Its report survived refresh and a cold-store check. Through the real browser it selected the Alder ferry pin, retook Alder Weald on tide 47 and supplied Pearl Roads on tide 48 while the main route remained occupied. |

Admission and quay service use physical capacity and filing order. They require no inference about which people own which accounts. A large backlog **already in front** can delay a departure, especially when many charters intentionally file losing bids. Many separate identities also grow the roster and database, and established allies can coordinate territorial concessions. Test distributed floods, account recovery and human retention before a hosted rollout. The browser lab's signed local identity is not hosted Google verification.

Captured locally in `outputs/harbour-returns/A shared quay - second departure.png` and `outputs/harbour-returns/Forty tides away - the returning charter.png`.

## The Pearl Narrows pressure test

Run `npm.cmd run world:coast` with Node 24 and open `http://127.0.0.1:4187`. This separate local sea begins after four paid preparation tides. The first new founder receives Hearth Quay. Pearl Company already has a forward base at Ochre Weald, and Heather League has reached Heather Roads. They have a nonaggression pact in their targeting policies. Each spends its own stores and can lose its staging base. They prioritize the newcomer's depot, approaches and estate even after an earlier raid fails. The world uses its own cookie and SQLite file. A reproduction through the actual UI is automated by `npm.cmd run world:browser -- --coast`; the normal playable clock keeps the six-hour tide. For an already-due local tide, use `npm.cmd run world:tick -- --coast`.

**Counterplay.** Cairn Roads supplies the Pearl Roads depot from the east. Capture Alder Weald at C4 to open a second crossing. Its extra holding adds upkeep and can itself be raided. A linked depot or Pearl Light station contributes one producer under the normal production cap and surge rules, whoever owns it. Under **Post a coastal watch**, assign one linked outer holding the defensive bonus that the old world fixed to the founding estate. The former station returns to ordinary strength. An isolated station loses the linked watch bonus. The chart names the earliest legal raid tide using public ownership, supply and respite. Its red marks show possible attacks; actual raiders appear in dispatches only after combat.

**Matched encounters.** Three 22-tide runs kept the two attackers, starting treasuries and player opening fixed, varying the arrival tide and its weather. The defender secured Cairn Roads and Pearl Roads and issued no orders on the next four tides. The direct response prioritized retaking Cairn Roads. The relief response prioritized Alder Weald and the depot, then moved its watch there. An absentee control issued no further orders. The baseline retained the same concentrated attacker setup with the ordinary graph and fixed estate watch.

| Arrival tide | Baseline direct / updated direct | Updated relief | Absentee | Raids against relief defender | Estate retained under relief |
| --- | --- | --- | --- | --- | --- |
| 4 | 8 / 8 depot tides supplied | 14 | 2 | 15 | 19 / 22 |
| 7 | 4 / 4 | 14 | 2 | 15 | 22 / 22 |
| 11 | 8 / 8 | 14 | 2 | 15 | 19 / 22 |

At the first arrival, Heather League captured Cairn Roads on tide 8. Tern still owned Pearl Roads but lost its supply. Pearl Company captured it on tide 9. The returning defender took Alder Weald on tide 11, retook the harbour on tide 12, and restored production around the occupied main route. Later the attackers took the undefended estate for three tides. They severed both routes on tide 24 and captured the depot again on tide 25. The capital survived. Both companies also attacked exactly the same isolated harbour in a paired control. Two equal commitments paid both fees and failed; an unequal commitment gave the stronger company the harbour. The victor's ally could not immediately retake it.

**Abuse and remaining gates.** Tests reject transfers, gifts disguised as voyages, negative commitments, attacks on capitals and watch assignments to enemy holdings. Refiling an order yielded one claim. New charters received only their own opening stores. In a paired handoff, an alternate founder deliberately conceded Cairn Roads. Taking that title cost the recipient six stores and three extra tides; settling the same neutral tile directly cost three stores. The two profiles could still coordinate ownership. The original four exclusive berths could also be exhausted before free-port charters were added. These tests establish neither collusion resistance nor long-term market fairness. There are no player-to-player gifts or settlement bounties in this ruleset. Before hosting, test berth availability and territorial collusion with recognized accounts, rotate the defender to another geographic seat, and run a human trial under a real deadline. The two captive-policy companies do not establish how a human coalition will adapt.

## What a captain chooses

- **Where to settle.** The pilot has 120 historic Soundings hexes and six capital berths. On the original chart, three belong to NPC kingdoms and three are human founding seats. Additional human kingdoms share working quays under the free-port rules. Vacant charters reserve a capital, producing estate and adjacent free opening. New kingdoms have two tides of two-way protection from attacks against existing claims. Capitals endure. Adjacent land or marked sea lanes connect provinces to a capital. Isolated outer holdings yield no stores and cannot send voyages.
- **What to risk.** File one revisable order and commit one to three stores. A neutral voyage costs one additional store plus administrative burden. Attacking costs another store. All attacks spend their cost, including failures. A supplied incumbent has strength two. Ties hold, and allied expeditions resolve separately. A captured holding gets two planning tides of respite. A kingdom can keep the founding estate guarded during an absence; active rivals can still take its distant unguarded holdings.
- **What to sustain.** Beyond three holdings, each additional holding adds one upkeep and one to the next voyage fee. A capital produces two stores; linked estates and woodland produce up to three more. The treasury holds twelve. Harvest earns one more with a working producer. A second consecutive empty close on the same outlying holding after its arrears warning releases it. An isolated holding gets priority for release, followed by the most distant linked holding. Capitals and founding estates are exempt. There is no kingdom wipe.
- **How to meet the weather.** A regional surge shuts exposed estates and reduces landing strength by one at exposed ports, roadsteads and estates. Shelter prevents both effects at the cost of the harvest or founding-estate watch bonus. No surge destroys a holding or lifetime record.
- **Who will contest it.** Copper Pilots prefer coasts and ports, Wardens prefer highlands and beacons, and the Amber Exchange prefers estates and woodland. Each has a finite purse, uses the same route and order checks, and sees public geography. Their ranking never examines other houses’ orders, purses or policies. Every 36 tides each region receives six surges.
- **What persists.** Local SQLite writes the private order, policy and owner-bound charter transactionally. Each settled tide has one durable journal entry. The player chart exposes public owners, seals and the last four reports, plus only the visiting kingdom’s orders and treasury. The separate D1 adapter batches journal receipts and a revision-checked world update in one transaction. A competing writer must reread the winning world before proceeding.

## First measurements

| Scenario | Measured result |
| --- | --- |
| 60 NPC-only tides | The three NPCs claimed holdings on 10, 10 and 9 tides. They finished with 6, 5 and 6 holdings and 3, 1 and 1 stores. A new kingdom received two linked holdings, six stores and five legal neutral openings; it captured its chosen opening on the next tide. |
| Active bloc and long absence | Two scripted expansionists avoided one another and preferred hostile holdings. Another kingdom kept its watch for 60 tides. The last human seat entered at tide 42 with five neutral choices and held six provinces at tide 60. The absentee kept its capital and estate. The six kingdoms held 8, 6, 6, 2, 6 and 6 provinces. The bloc attempted only **one** raid on occupied land. A genuine sustained siege is still an open test. |
| Overextended empire | A controlled 17-holding kingdom began with a full treasury. In 24 unattended tides it fell to seven holdings. All ten lapses followed a prior warning naming the same holding. Its capital, founding estate and accumulated service survived. In an earlier pilot without lapse, the three NPCs all stalled at zero stores by tide 60. |
| Storm shock | Paired identical one-store landings on a surging roadstead split outcomes. Harvest failed to land and its estate went idle. Shelter took the roadstead and finished one store ahead. |
| Coalition contest | Two kingdoms with real supplied paths to the same neutral holding tied and failed to take it. A subsequent single expedition succeeded. Immediate retaliation was unavailable under the respite rule. This controlled position tests a rule, rather than the likelihood of spontaneous alliances. |
| Persistence and contention | Two Chrome profiles held different kingdoms, one filed and refreshed, the server stopped, a local writer settled its due tide once, and both profiles recovered the correct holdings and policy. Four simultaneous local D1 writers produced one tide receipt. A cold D1 runtime caught up through tide 28 with 28 unique receipts and an exact match to the deterministic reference state. |

## Storm relief

Run `npm.cmd run world:relief` with Node 24 and open `http://127.0.0.1:4188`. The third local chart uses the existing Pearl Narrows geography, regional surge forecast, territorial orders and SQLite clock. It starts four tides into the companies’ ordinary operation. Its cookie and `.crownreach/world-lab/narrows-relief-v1.sqlite` are separate. A visit settles due six-hour tides. `npm.cmd run world:tick -- --relief` checks the same local save for due tides. The browser fixture uses a private temporary database and an advanceable clock for a complete voyage in minutes.

### Sailing the packet

The numbered quays at Spice Gardens, Pearl Light and Reed Yards store at most two crates each. A connected, working producer replenishes one crate on alternate tides. Any charter can commission a local carrier at a stocked quay, including a free-port charter with no land. Cargo moves physically from that quay. It cannot fulfill demand at its own loading port.

A surge that costs Pearl Company or Heather League a linked harvest can trigger a commission. Sheltered production, disconnected holdings and producers already over the yield cap generate no bounty. The faction must pledge three real stores. They occupy three spaces of its twelve-store treasury until settlement. With a reserve already on hand, the faction consumes one crate to replace one lost unit of harvest. Repeated shipments cannot stockpile future protection.

Choose a commission, a loading quay and an outside or sheltered course. Filing uses the same tide order as a territorial voyage. An accepted load costs one store. Sealed competitors for the same crate or pledge resolve at the tide with rotating first consideration. Unsuccessful applicants spend nothing. An unclaimed pledge expires after eight tides. Booking it commits payment through arrival. NPCs with no planned territorial voyage may bid on another company's commission after three open tides, under the same stock, capacity, routing and settlement rules.

The packet sails one connected stretch per tide after loading. Open crossings wait through the regional surge and its following swell. Inside ferries keep moving. Compare the arrival tides for the actual leg sequence. A captain can redirect the same crate once from its current waypoint, to a different funded commission or a different course, in exchange for a tide order. Otherwise it keeps sailing while the kingdom files other orders or is away. Select **Coastal orders** to return to the territorial chart.

A completed delivery pays up to three stores within treasury capacity. The rest of the original pledge returns to the issuer. The sponsoring region receives provisions. The same sponsor awards two, one, then zero service seals for repeated deliveries within twelve tides. Seals belong to that charter. The first credited delivery opens a twelve-store bonded warehouse for a landless charter. Commercial cargo cannot be gifted or sold back into the source warehouse.

### Harbour pilots after bonded storage

On newly created relief coasts, the **Harbour pilots** desk opens after a charter earns relief standing. Six stores and the next order reserve a named exposed stretch for one forecast tide of receding swell. Any packet reaching that stretch on that tide may cross. The surge remains impassable. The sponsor can retain one window at a time and competing bids for the same window charge one treasury. No bounty or service seals are awarded for funding the pilots. An older relief save keeps its original navigation rules.

Two landless charters played the comparison through the local atlas. The guild returned at tide 28 with twelve stores and booked Alder crossing for tide 32. Its rival loaded the same Pearl Light cargo for Reed Yards. With the public pilot station the packet delivered on tide 33, one earlier than the identical unaided outside course. Treasury immediately after settlement and ordinary income was 8 instead of 12. The free sheltered course would have arrived on tide 32 if booked initially. Keeping the outside plan preserved the courier's order and unused diversion. An underway captain now sees that comparison beside the actual weather estimate. How often another human would pay for this service remains a playtest question.

Run `npm.cmd run world:browser -- --pilots` for the keyboard-funded crossing and touch-width courier. Captures are in `outputs/harbour-pilots/`.

### Charter a granary

Select a supplied holding on the 3D coast and open **Crown granary** or **Parish granary** to inspect the price and the next exposed crop. Select the finished building to inspect its reserve and current-tide service. In the accessible chart, open **Storehouses**, select a holding, then choose **File building charter**. The survey marks the proposed house and at-risk harvests. The desk quotes the price, capacity and next exposed crop. Five stores and one tide order open a house with one barrel. Reusing vacant walls costs three. The crew can run one site, so moving it closes the former house and forfeits its grain. The investment settles after raids. A lost or disconnected building site costs nothing and the existing crew stays put if its original holding survives.

| Site | Who it can feed during a surge | What is at stake |
| --- | --- | --- |
| Crown granary | One linked flooded producer anywhere in its own realm per tide | Two barrels behind a protected capital. Free moorings carry no title to the host’s quay. |
| Parish granary | One linked flooded producer within two local land steps. Neighbours get first call. | Three barrels at a contestable holding. A foreign harvest earns one service seal. Capture disperses the stock and leaves walls the new owner can refit. |

From the tide after opening, each third tide can buy one barrel for one store. The crew needs a supply route home and a producer already working in its realm. Cut-off parish crews can still spend existing grain locally. Restoring the home route resumes purchases. A rescued harvest counts toward the ordinary yield limit. A sheltered crop, a harvest already rescued by another crew, or a realm already producing at the limit consumes no barrel. Crown crews draw first. Parish crews share priority in rotation. Service seals record who helped and confer no combat power.

On return, **Harvest dispatch → Inspect holding** shows whose crop was saved and what your crew spent. Other captains can see a house and who operates it. Stored grain and purchases belong to its keeper. Both participants see a grant. Relief worlds saved before this addition start with no houses, using existing titles and treasuries.

On newly founded relief coasts, the Heather League may invest its single building crew in a captured export estate. It considers a parish when the public rack has space, the next loading tide threatens that crop, and it can afford the charter and keep a store for a refill. Its original relief station keeps its normal commissioning rules. The League can forgo a raid for the work. A rival can still take the site before construction settles. Select the finished granary to see its keeper and the public export rack.

### The shared berth register

New relief coasts give each issuing quay a small public register. If several carriers can fill one commission, loading starts with the first filing charter number after the last contested delivery there, wrapping to the lowest filing number. The first tie follows tide order. A solo carrier can load immediately. Only delivery of the contested crate advances the register. Changing course to the same destination preserves the claim. Diverting it to another issuer leaves the original register in place. Stock, voyages, escrow and service pay use the same rules as before.

On the relief chart, the lantern identifies Pearl Light and the reeds identify Reed Yards. An open station has a gold seal. Brackets mark your destination. Select a station beneath the map to compare its available sailing. The strip shows the filing deadline and whose shared delivery was last. Only the successful delivery enters the public berth register. Sealed bids and the carrier underway retain their existing visibility. Existing saved coasts continue to use their original tide-order system.

Run `npm.cmd run world:campaign` and `npm.cmd run world:campaign -- --holdout` for the matched campaigns. The two-profile, cold-restart replay is `npm.cmd run world:browser -- --berths`.

### Evidence and remaining questions

| Actual scenario | Outcome |
| --- | --- |
| Same Pearl Light crate and Reed Yards destination | Booking at tide 4 arrived on tide 7 outside or tide 8 inside. Booking at tide 28 arrived on tide 34 outside or tide 32 inside. All four voyages settled at their quoted tide. Every physical segment follows existing playable graph edges. |
| Competing bids and diversion | Two kingdoms bid different funded commissions against the last Spice Gardens crate. One loaded. At Cairn Roads it switched sponsors, released the first pledge and delivered the original lot by the sheltered route. A second diversion was unavailable. Sealed books were private. |
| One peaceful charter, 72 tides | Thirteen funded pledges including the two opening pledges, twelve deliveries by all carriers. The human policy earned 19 service seals without taking a holding. It actually banked three stores and returned 30 to issuers from its shipments as its warehouse filled. |
| Six coordinated charter books, same 72 tides | Thirteen pledges and twelve deliveries again. Together the six kept 18 stores and 24 seals, returned 18 stores to the issuers and lost 62 bids. Every settled pledge split exactly three stores between carrier and issuer. Multiple identities can crowd out a rival or spread first-service seals. They cannot combine treasuries or manufacture contracts. |
| Real Chrome and SQLite | Keyboard filing and refresh preserved the private sailing. At 390 px, a touch captain redirected a loaded packet. After closing the carrier's profiles, a return on tide 9 showed the tide-8 delivery, three credited stores, two seals and a 12/12 warehouse with zero holdings. A separate cold SQLite restart recovered the tide-7 outside arrival only once. Unattended NPCs delivered to one another. |

The short-term return after a peaceful charter fills its warehouse is mainly regional protection and service standing. The 72-tide policies measure market capacity and accounting. They do not establish repeat enjoyment, equal booking access under an organized crowd, or the right real-world cadence. Playtest whether someone returns to help a specific faction after gaining bonded storage. The relief flow has run locally in SQLite and desktop Chrome with narrow touch emulation. A physical phone, independently human merchant competition, hosted relief settlement and an unattended production clock remain open.

Run `npm.cmd run world:test` and `npm.cmd run world:browser -- --relief`. Captures from actual play are in `outputs/storm-relief/01-passage-comparison.png`, `04-packet-at-sea.png`, `05-redirect-phone.png` and `03-delivery-phone.png`.

## Gates before a public world

1. **Contest density and diplomacy.** The mixed run ended with 34 of 120 holdings occupied. Test a small group of adjacent starting regions and named scarce harbours before expanding the player cap. Run coordinated raids on an active and absent target for 30 tides across rotated capitals. Require newcomer access to a producing holding, a viable recovery order and an accessible neutral trade partner under that pressure. Measure whether human traders can coordinate escorts, diversions and local supply when a bloc pressures the fallback camps as well as the original relief quays. Do not pool attack strength.
2. **Regional markets and abuse resistance.** The local relief variant now has finite producer stock and two NPC-funded storm commissions. For the flagship, reuse the sandbox’s limited regional freight stock, destinations and changing prices. Validate public NPC contracts for genuine deliveries with human competitors before considering direct gifts or bilateral trade. Count finite independent demand, net delivered goods and unique contract windows. Returning the same cargo or passing it among allied accounts must never generate income or service credit twice. Test a same-controller ring, organized harassment and protection cycling. The absence of player-to-player transfers in this pilot is not a tested anti-alt identity system.
3. **Entry, recovery and NPC succession.** The pilot now has free-port entry and a return dispatch on both local charts. The hosted design still needs a Google-bound kingdom, account recovery, high-volume admission tests, and a voluntary retirement/succession path preserving history. Avoid forced eviction of absent owners. Test an occupied coast and a founder returning after a month before promising open-ended admission.
4. **Unattended tides.** A separate [private fixture trial](clock-trial/EVIDENCE.md) has now run one actual linked cloud invocation, missed-cutoff rejection, bounded recovery and a hosted-to-local logical restore. The schedule is paused. Longer-running clock reliability and the production authorization model still need verification.

   **Earlier local baseline.** The Sites recurring-updates reference supports a linked cloud task calling an authorized unattended writer, including when a Site is closed. It requires independent writer authorization, publication, a fresh cloud write and readback. A Worker request handler and visit-triggered catch-up alone do not establish this. The lab has proved a clock with its HTTP server stopped and concurrent local D1 settlement. This earlier check established local D1 behavior. The private trial above extends the evidence to one live service invocation. Use a separate pilot data namespace, idempotent revision-checked writes and due-time checks. Add advance notices with opt-in delivery only after these gates.
5. **Release.** Keep public multiplayer and existing saves on the sandbox. Production gates include account-isolated world joins and orders in D1, restoration from a backup, overlapping order versus clock submissions, long-running economy/abuse tests, a six-person playtest, phone map readability and a verified unattended tide with no visitors. The pilot does not migrate any existing game state.

Local captures from the two-profile run are in `outputs/world-pilot/persistent-chart.png` and `outputs/world-pilot/standing-orders-phone.png`.

### Reedbank at Galehaven

Visit the Galehaven Smokehouse or select Pearl Narrows on the strategic chart to see Reedbank. A paid salt delivery from either pan lays the towpath and opens the cooperage. The next paid delivery opens the riverside market. Its fifth rack can buy one more cargo before curing frees space. Its purse, bidding rules and charter credit limit still apply. Any captain can sell, including a newcomer while another crew holds the fishery berth. The buildings stay when the yard empties. An older four-region save starts counting its next paid arrivals because previous saves did not record how many consignments funded public works.

### The Willow Cut timber decision

A settled Reedbank gets four tides of notice before a downstream surge. The first watch is tide 17 for the crest on tide 21, then every 36 tides. The broken towpath holds incoming barges at Sirocco Slip. Ridge carts can still unload at Galehaven. If the coast missed the watch before a save upgrade, it waits for the next forecast.

From the Pearl Narrows chart mark, open Galehaven Smokehouse. While the path is out, one team can haul the Willow Cut timber raft for one store and its tide order. Sell it to the cooper for three credits from the market till, or lay it as public decking so every waiting barge can unload at the next cutoff. The last useful filing is two tides before natural reopening. A newly arrived captain can file on the same terms as the local berth holder. Coincident tenders use a rotating seat priority and only the accepted crew pays. Without repair, water recedes after five tides. The towpath, cooperage and earned market capacity survive the flood.

When your own barge is held, select **Hoist public tow signal** at Sirocco Slip or Galehaven. A timber diamond rises over the broken boom. Other captains can select **Timber requested** on the strategic map to visit the works. Hoisting shares one fact: a waiting barge is asking for repair. It leaves your tide order in place. The signal comes down when the raft is used or an early repair can no longer help. Waiting for the water to recede still costs no timber.

### Scout a salt crossing

At Rose Steps or Fennec Pans, zoom out with the telescope. The dotted ridge road and dashed barge course both lead to Galehaven. Select Red Notch or Sirocco Slip to visit the crossing and see the forecast arrival. **Book at** takes you back to the supplier with that course selected. **Load rose salt** files the order. **Show regions** restores the four-region chart and keeps your selected station when you return to its region. In the ledger you can compare the same arrivals at either supplier.

### The Heather League pitch convoy

At either White Reach yard, select the forked pennon to visit Heather’s working crew. It appears once a keg is loaded and stays through the tide it reaches Marsh Net Loft. The ochre lug sail carries a plum stripe. The sled carries the same forked standard. If another carrier takes the last keg, the yard buttons show which other supplier still has stock.

New fisheries give Heather a reason to spend a provision. When Galehaven has salt, the loft has no nets or pitch and no pitch is underway, the League will take the ice road if it saves a tide and leaves one provision in reserve. Otherwise it favors the provision-free cutter. Both consume real pitch stock and a funded berth. Existing version-two fisheries retain their original dispatch rules.

### A watch on the outer holdings

Open **Find a foothold** to scout an affordable landing. When the approaches are occupied, the chart shows up to two places to challenge, with the crew commitment and total cost. The selected tile shows when a surge weakens the landing. The rival’s watch station stays private. On a supplied outer holding, **Post watch here** brings guard strength to three. Ties hold. The watch can staff one holding at a time. **Switch to harvest** restores the chance to earn the additional store from a working producer. Either change leaves an already filed voyage in place.

### Choose a first mooring

On the regional map, **Choose a charter** opens the register. A crown starts with a protected capital and an estate. A free merchant starts without land. Select **Moor at** to visit the suggested port, then use the arrows beside the quay to compare landings. A brass ring with crossed slats marks a port whose available approaches are all held. The dial shows the first tide you could file a challenge and the tide when it could settle under current protections. The captain still has to pay the crew and win the landing.

**Choose this port** returns to the register with your name intact. Once you sign, **Harbour bearings** offers a landing or paying work when either is available. A landless captain can use **Compare moorings** again. Moving costs one store and withdraws a filed order. Looking at another port costs nothing.

### A Rainward coil for the fishery

Commission **Hand lay** at Crownleaf Loomhouse or Sedge House. When the coil is ready, choose its destination on the loom. **Alder** pays two credits and keeps the coil on its twin-lift rack. **Marsh seine** pays one credit to send it by Kingfisher Bend to Marsh Net Loft. The smokehouse reserves the fare on loading and leaves at least one credit in its salt purse. An unsuccessful boat keeps its coil and can still sail to Alder.

Marsh has one public frame. The four cork floats mark a strung net. Once it works a catch with one Galehaven salt, the frame reopens and the net carrier earns a fishery stamp. A captain who delivered the salt can earn a separate stamp from the same catch. The regular pitch crews retain their rack and their place in line. A second reed seine waits behind a tarred net if one is ready. A stamp and one trade credit allow a captain to apply for the existing working berth when its term opens.

### Heather League accounts

A new fishery uses version 4. When the Heather League has a funded pitch passage and stock but insufficient space in its trade account for the fare, it can spend a tide drawing earned credit at Galehaven. Its treasury must have enough room after relief obligations. On the following tide it can compete for whatever stock and berths remain. The usual berth claims, supplies and fares still apply. Previously established version 2 and 3 fisheries keep their original dispatch decisions.

Run `npm.cmd run world:campaign:coast` for two local 144-tide campaigns. Add `-- --holdout` for the two reserved starting configurations or `-- --legacy` to use version 3. The flags can be combined. `npm.cmd run world:play:accounts` opens both fishery versions in local Chrome at the same campaign checkpoint and saves the harbour comparison.

## Next local design milestones

1. **Construction and tile fit.** Use the Reedbank drying floor and upgrade as the first player-built civic district. Rehearse an occupied estate with a nearby moving unit at normal touch zoom. Try a larger-footprint isolated fixture only if placement and camera adjustments leave a demonstrated collision. Keep chart scale, adjacency and saves stable.
2. **Markets and trade.** The first salt voyage now uses a stall-side quote, costed seal, and paid landing receipt. Use playtest observations before applying this pattern to other goods.
3. **Item administration.** Seed a persisted catalog from actual salt, pitch, raincord and granary definitions. Stable item IDs survive renames and are shared by inventory, cargo and markets. Each definition has an original icon. Distinguish tradable goods, placeable structures and any necessary cosmetic props. Goods can be icon-only in inventory and use a cargo model where shown in the world. Placeables require validated model IDs per build and upgrade stage, a footprint, costs and stat ranges. The in-game editor must show model assignments or their absence, allow search, creation and edits, and retire an in-use item from new circulation while preserving existing holdings and orders. Draft changes need explicit validation and activation before they can affect the economy. The first local fixture must demonstrate a persisted edit reaching both inventory and market, validate model and icon references, and prove ordinary accounts cannot read or mutate the editor through server endpoints.

## Local item catalog

Use the [harbour register](catalog/README.md) to edit draft goods and building patterns, activate an edition for a new isolated coast, and play it from the normal chart. Start with `npm.cmd run world:catalog -- first-coast`.

### Tamarisk Well

In a fresh four-region world, open **Regions → Ochre March → Tamarisk Well**. Any captain with a free freight hold can spend one order and two stores to build on the single public plot. The brine cistern keeps Fennec's overflow for its next empty rack during dust. The pack shed keeps the same overflow for an empty Rose Steps rack during clear weather. Review the destination before confirming. The first settled plan occupies the plot permanently. Either work holds one surplus harvest, then releases one lot on an eligible tide. Ordinary merchants collect it through the pan's existing loading queue and sell it at the market bid. The builder receives no priority.

### The Alder Downs boundary

In new Pearl Narrows and Rillwater worlds, select Alder Downs beside Hearth Quay. Its holder can post the ordinary watch or choose **Review handback**. The confirmation shows the change in upkeep and how many other holdings would lose supply on the current map. **Confirm handback** uses the next tide’s order. The filing stays private and can be withdrawn until settlement. Releasing the title costs the holder its garrison and saves one store per tide only while that holding would incur upkeep.

At settlement the gate opens. Already-filed contenders pay their quoted fee and compete with their actual crews. The outgoing garrison stands down. If the holder staffed a granary here, the review also shows the grain that will be lost when it closes. A later captain still needs a reachable landing, an available quay departure and enough stores. Existing capture respite runs to its normal end. Any captain can take the Downs again under the ordinary rules. Older charters without this boundary agreement continue under their original rules. The same controls are available by selecting Alder Downs on the logbook map.
