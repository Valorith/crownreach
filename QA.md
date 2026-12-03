# Crownreach release checklist

## Blue Gate with the camera at rest

Inspecting Blue Gate at 390 × 844 used to put the forecast lantern at x=412, beyond the right edge. The dedicated inspection now includes the lantern at x=315, Warden Steps' mooring at x=29, and all six ice plate centers. The 1120 × 760 view includes all six as well. The firm road stays joined on both T15 and T16. On T16 the upper lamp is lowered because a new booking would wait five tides. On T18 the plates themselves have separated.

The isolated Chrome renderer replayed those public observations from the Blue Gate supplies fixture and checked them against the existing forecast lookup. At each size and state the fixed lantern and a visible interior floe selected Blue Gate. With reduced motion, each 550 ms stationary sample added zero frames. The scene submitted 13 draw calls with the upper lamp visible and 12 with it lowered. The prior portrait samples used 12, 12 and 11. The check covers the crossing camera and scene picking. Player recognition and physical-device behavior remain untested. Matched local captures are under `outputs/paused-blue-gate/`.

## Reading supply from a 3D title pennant

At Fox Fell, the same upright pennant used to survive the recorded Marsh Downs supply cut. An owner's disconnected holding now hangs two separate cloth ends from a crossbar. Reconnection restores the ordinary pennant. Other captains see the ordinary ownership marker. Neutral ground has no standard.

Read-only Chrome comparison at 390 × 844 and 1120 × 760 used the title-layer observations from the T27/T28 Marsh sequence in `world/late-charter.test.mjs` and the T13 neutral Pearl Roads case in `tests/landing-stakes.mjs`. The fixture mounted the production geometry, coastal camera, and picking code without running the world or its clock. Changing supply alone with the T19 fixed-ownership inputs from `world/world.test.mjs` refreshed the shape in both directions. Switching to a rival's perspective showed the ordinary shape. Ground and pennant selection, drag, wheel and keyboard dismissal worked. The fixture served checked-in assets through read-only browser interception.

The cut standard uses 58 triangles versus 44 for an ordinary one, in the same single mesh. On the 390 px continent overview its Fox Fell difference occupied an 8 × 9 pixel box including shadow. The supplied close and overview frames were identical before and after. Captures are in `outputs/land-title-pennants/`. Recognition at full extent on a physical phone still needs a player.

## Finding a public capture from the default 3D board

Run `npm run build:unified` and `node tests/settled-world-return.mjs`. After a local Worker restart on the same disposable D1 storage, two independent captains opened the normal 3D entry at T22. Tern Survey had 12 stores and a pending C2 landing, Rook Wharf had 6 stores and a pending C3 landing. Each reviewed their own order. Both saw Heather League's granary at Tern without its private stock.

Before the change, neither captain's Harbour bearings listed Pearl Company's capture. Selecting C4 by address was necessary to reach its takeover detail from the chart. The existing Bearings menu now offers one optional visit to the most recent public NPC takeover still held by its captor. It follows the captain's own opportunities. Both captains inspected Alder Weald from 3D and found the same title on the strategic chart. At Rose Steps, Red Notch showed a one-tide dust delay while the barge had none. Both still quoted T26 arrival. The chart reported the same forecast.

Desktop keyboard focus stayed on Bearings until the captain chose a destination. The 390 px test used emulated touch and reduced motion. Inspection issued zero POST requests, both filed orders survived the inspections, and the C4 link disappeared from open Bearings on the T26 refresh. The screenshots in `outputs/settled-world-return/before.png` and `after.png` show the same quay and tide. This checks a scripted local visit.

## Returning to an NPC capture at Alder Weald

On T21 Rook Wharf held Alder Weald (C4). Both browser profiles closed. Pearl Company took it on T22. A fresh visit on T23 previously showed only the new owner. Inspecting the holding now also names the former owner and the settled tide, using a matching public raid and claim while the capturing NPC still holds title. The selected strategic-chart mark and its keyboard option use the same report. The report expires with the four-tide journal at T26. A repelled landing generates no takeover report.

Run `npm run build:unified`, then `node tests/pearl-at-alder.mjs`. The packaged local Worker check uses a keyboard on desktop and touch at 390 px with reduced motion. Both returning profiles saw the same transfer. Filing a separate order before settlement left the other captain's view identical. Inspection sent zero POSTs. The browser contexts and disposable local Worker closed after each run. Run `node --test world/league-estate.test.mjs world/late-charter.test.mjs world/pearl-pilots.test.mjs` for the matched defense, expiration and related rules checks. Matched T23 captures are in `outputs/pearl-at-alder/before.png` and `outputs/pearl-at-alder/after.png`.

## Inspecting the Marsh Downs supply cut

At T27, selecting Fox Fell (L1) or Marsh Watch (K2) already traced the break to Marsh Downs (K3) and offered a six-store bid. The inspector omitted the other holding that would regain supply. Its existing caption now counts the contiguous group of the captain's own cut-off titles when a quoted landing connects that group to a supplied bank. An unavailable landing during capture respite does not get a restoration estimate.

Two synthetic captains reopened the same T27 position in the packaged local Worker. The 390 px reduced-motion captain selected Fox Fell on the chart, returned to 3D and tapped **Inspect K3**. Inspection and view changes issued zero POSTs. Pressing Enter on the separate six-store challenge issued one order. The desktop incumbent could see neither the private supply cue nor a change to its chart from that filing. On T28 both profiles saw Marsh Downs change hands, both cut-off holdings regained supply, and the old cue cleared. This uses a scripted campaign and emulated touch.

Run `node --test world/late-charter.test.mjs world/harbours.test.mjs world/frontier.test.mjs`. Matched local screenshots are in `outputs/marsh-junction/before.png` and `outputs/marsh-junction/after.png`.

## Twelve tides after late landfall

Run `node --test world/late-charter.test.mjs world/harbours.test.mjs world/league-estate.test.mjs`. The campaign clones a canonical T20 world after a salt factor has played sixteen tides. Both copies have the same four-store merchant at the same quay, two active NPCs, the same weather and the same twelve incumbent orders. The incumbent challenges Marsh Downs on T23 in both branches. Each player policy reads its own chart.

| Settled tide | Trade around the salt factor | Hold the Marsh approach |
| --- | --- | --- |
| 21–24 | Frost pitch loaded, held at Frost for one tide, then paid 4 credits at the loft. | Three parcels linked on T23. The incumbent took Marsh Downs on T24. Two titles remained, both cut off. |
| 25–29 | A second pitch run paid 2 at Fennec on T29. | A two-store landing at Heather Downs restored a foothold on T25. Saving to 6 stores funded a three-fare, three-crew challenge. Four parcels reconnected on T28. The purse closed empty twice and the outer parcel lapsed on T29. |
| 32 | 6 stores, 4 credits and salt aboard at Slip. Two of the six credits earned paid for this load. Its sale is outside the window. | 3 stores, 3 linked titles and 1 upkeep per tide. These parcels earned zero producer seals. |

A third replay holds the same opener and loss fixed but buys another cheap parcel immediately after Heather Downs. It finishes with four titles, only two linked, two upkeep per tide and one store. Through T32 that captain never recovers the junction. This fixture demonstrates the value of saving for the fare. It measures neither long-run territorial profitability nor typical human behavior.

The landing inspector and accessible logbook previously quoted the full fare without identifying why it stays high after a supply cut. Both now show the captain's own number of cut-off titles and the upkeep already included in that fare. The total and the legal order are unchanged. No opponent's supply or watch strength is needed for the explanation.

A packaged local Worker/Chrome spot check reopened that T27 position with two synthetic profiles. The 390 px reduced-motion newcomer saw “2 holdings cut off · fare includes 1 upkeep” on both the Marsh Downs map quote and the logbook land order. The desktop incumbent saw its own two-store fare without that note. Chart selection, view switching and keyboard inspection sent zero POST requests on either profile. The twelve-tide campaigns were scripted engine runs; the browser check covered inspection at T27.

## Inspecting the Reedbank works across views

On c888249 a builder and a carrier both visited the upgraded Rowan weighhouse in 3D. Switching to the paper chart turned the selected object into the underlying “Rowan Roads · R5” index entry. The adjacent roofed loft had no entry. The paper chart now uses distinct marks and index options for the settled works and receiving porch. A floor uses a trestle silhouette; the roofed works uses a roof; the porch uses scales. Either underlying parcel is still separately selectable. The map uses the public settled stage and the existing pinned item edition. Surveyed or pending work does not open a receiving porch.

Run `npm run build:unified` then `node tests/reedbank-inspection.mjs --capture`. Two synthetic captains funded the district with real shipments, built its floor and roof, and sent another barge from Rose Steps. At tide 14 the carrier had freight at Sirocco Slip. Desktop keyboard and 390 px touch both retained “Rowan weighhouse” when switching views. An arrow key and a direct tap each selected the adjacent loft, followed by a round trip to 3D and a separate ground selection on tile 48. Through the tide 15 delivery refresh both clients kept the weighhouse selected and keyboard focus on the chart index. Inspections issued zero modifying requests. Both ran Chromium in reduced motion. The touch run establishes that the stamp can be tapped in this fixture, while the native index offers a larger target. Physical device accuracy remains unmeasured. Captures are in `outputs/reedbank-inspection/after/`.

## Alder ferry storm signals

Before the crest, the old landing still showed its ordinary ship pin and the overview's flood button kept the same wave through warning, washout and reopening. The existing broken ramp and displaced punt communicated damage only after it happened. The dock now hoists a striped storm cone during a public crest notice while its ramp is serviceable. It displays crossed timber blades while the ramp is actually out and stows the signal when the ferry reopens. The existing map controls carry the matching silhouette and an accessible current status. The published crest and reopening tides drive the daymark. The separate forecast for a voyage starting next tide still drives the route preview.

Run `npm run build:unified` and `node tests/alder-crossing.mjs`. In two isolated synthetic profiles on the local packaged Worker, both crews saw an open landing and a T15 crest forecast at T14, the closure at T15, and open service at T20 without funding early repairs. A separate serialized revision-2 coast at T15 showed open service without flood works. The comparison used a fixed close camera with the inspector dismissed and reduced motion at 1120 × 760 and 390 × 844. The closed overview locator returned both profiles to the landing. Browser previews made zero modifying requests. All three stages still comprise two meshes including the boat. Measured dock triangles without stored timber were 304 open, 384 warned, and 320 closed. The signal adds no frame callback. `node --test world/freshet.test.mjs`, `node tests/camera-journey.mjs`, and `node tests/unified-package.mjs` passed. Phone coverage is Chromium emulation; recognition by a first-time player remains to be tested.

Matched captures are in `outputs/alder-crossing/{before,after}/`. The new original timber and canvas geometry is in `world/coast-mesh.js` and the new map symbols are in `world/deck.js`.

## Navigation on first landfall

The unchartered landing at performance commit `8bd9a0cacea164594310fbcdcbdce6272105fce3` had a grab cursor on desktop and an accessible name on its home-harbour button. Neither opening showed how zoom was anchored. The icon's visible caption was empty on both layouts. The first-landing subtitle now shows drag and pointer zoom or drag and pinch, and switches to keyboard shortcuts when the canvas has keyboard focus. It yields to object inspection, a founded captain's name, and the paper chart. The existing Home control has a visible caption.

Run `npm run build:unified` and `node tests/navigation-landfall.mjs`. The browser records the initial visible board before interacting. At 1120 × 760 and 390 × 844 the hint cleared the tide forecast, Home retained a target of at least 44 × 44 CSS pixels, and one activation at Rose Steps returned to Hearth Quay. Both views selected tile 0 after the round trip. Inspection and navigation issued zero modifying requests. Matched screenshots are under `outputs/navigation-landfall/{before,after}/`. These are automated checks with fresh synthetic profiles and reduced motion. Unaided human recognition and physical phone gestures await playtesting. The earlier returning-load recording is `outputs/return-load/after/well-to-barge.webm`.

## Reedbank pan and strategic zoom

On a local packaged Worker, two synthetic captains delivered salt and built the Reedbank loft floor and roof. A second Rose Steps barge reached the working town during a 60-move close pan. Each run then zoomed out to the regional landmarks. Run `npm run build:unified` followed by `node tests/reedbank-pan-budget.mjs`. It uses six disposable browser contexts and Worker fixtures sequentially, three per viewport. The benchmark instruments camera callbacks and renderer submission in the served client, and uses Chrome's layout counters. Each trip checked that freight was animated during the pan and that navigating made zero modifying requests.

Median across three runs per build, comparing 95f3406 with batched atlas-label measurement:

| Strategic zoom | Before | After |
| --- | ---: | ---: |
| Desktop layouts per chart callback | 5.09 | 2.74 |
| Desktop time in chart callbacks per zoom | 22.8 ms | 16.8 ms |
| 390 px, 4× CPU layouts per zoom | 157 | 78 |
| 390 px, 4× CPU time in chart callbacks per zoom | 85.6 ms | 60.9 ms |
| 390 px, 4× CPU browser layout time per zoom | 34.1 ms | 25.7 ms |

The atlas finishes updating captions and visibility, measures visible labels together, and then positions them in their existing collision order. Close-pan p90 frame intervals stayed around 17.1 ms desktop and 35.1 ms narrow. The wide view still submitted 73 draw calls and 134,852 triangles per median frame. These measurements support less main-thread work at overview zoom. They do not establish higher frame rates or physical-phone battery savings. Machine: Windows, i9-14900KF, RTX 4070 SUPER via ANGLE/D3D11, headless Chrome 158.0.8127.37. The narrow run throttles the CPU on the same desktop GPU.

## Locate an underway load after a cold return

At tide 7 a salt barge from Rose Steps is at Sirocco Slip, bound for Galehaven. A different captain has built and fitted the public Tamarisk derrick. After closing the cargo inspector on `6fdbb72`, finding it again through Regions and Ochre March reset a chosen desktop camera span from 8.973 to 4.45, and a phone span from 10.284 to 5.1. The captain's slip now names the endpoints and current stop for their own loaded regional freight. Activating it pans once to the vehicle while keeping the lens. Inspecting the upgraded well also leaves the slip within reach. Filed orders retain their existing review flow.

Run `npm run build:unified` and `node tests/return-load.mjs --film`. The test files legal orders in a disposable local Worker, restarts it against the same D1 fixture and enters at the normal game root. Both captains recovered the same public shed and derrick. Only the carrier received the shipment. Explicit location kept the chosen span in both viewports and centered the rendered boat within 0.02 world units. The paper chart and 3D board both retained Sirocco Slip. Desktop keyboard focus moved to the selected heading. Both inspection runs made zero modifying requests. Phone testing used reduced motion and 390 × 844 Chromium touch emulation. A read-only camera probe measured framing; the separate uninstrumented unified-package regression passed. The capture is `outputs/return-load/after/well-to-barge.webm`.

## Rose Steps crossing quotes

Both stamp-sized route buttons now name the physical crossing. On T4 the Red Notch road forecasts three tides of dust delay (T10 arrival) while transshipment at Sirocco Slip gives a T8 barge arrival. On T8 dust is at the pass now, but a new ridge load reaches it after the dust clears. The ridge stamp reads “T11 · No delay” beside the T12 barge. The regional forecast, raised/lowered booking arm and selected 3D route trace already existed. The stamp uses the existing load-specific quote.

Run `npm run build:unified`, `node tests/rose-route-choice.mjs` and `node tests/unified-package.mjs`. The first synthetic captain booked by touch with reduced motion at 390 × 844. The other booked by keyboard with normal motion at 1120 × 760. Opening the yard and comparing routes issued zero mutations. Each confirmation filed one order, the other captain's state stayed identical and both sales settled at their quoted tide. The labels fit the existing controls at both sizes. Compare `outputs/rose-route-choice/before/phone-T4.png` and `outputs/rose-route-choice/after/phone-T4.png` for matched views. Physical-device and unaided player recognition remain open.

## Tamarisk loading derrick

At the same tide-10 camera position, the old hoist's spreader lined up with the skid and its rope nearly disappeared against the paving. The revised jib reaches across the skid and suspends an empty slatted cradle on a triangular bridle. The salt stays on the approaching cart. The geometry shares the original well pick ID, material and draw batch. The extra four square-section beams and one six-sided pulley add 62 triangles to the fitted model. There is no new animation loop.

Run `npm run build:unified`, then `node tests/tamarisk-shed.mjs --rigging` and `node tests/unified-package.mjs`. The regional test founds two synthetic merchant charters through the local Worker. The 390 px builder confirms the shed, then either keeps it or fits the derrick. Both profiles close before the fit settles. On restart only the builder sees the pending fit. Both see the same public works after settlement (T7 shed, T8 derrick). At T10, the desktop observer closes the inspector with the keyboard. The touch builder closes it and selects the awning or the exposed pulley by tapping the geometry. The inspection sequence issued zero modifying requests in each branch. The salt dray remained selectable across the chart round trip. The normal public reserve and dispatch checks passed.

The before and after phone views of the basic shed were byte-identical. Reduced-motion desktop (1120 × 760) and touch (390 × 844) were exercised in Chromium emulation. Human recognition and physical-device frame time remain unmeasured. The comparison is in `outputs/tamarisk-rigging/tamarisk-hoist.png`; the original model source is `world/coast-mesh.js`. The shipped Windows kits were outside this rehearsal.

## Wheel reversal at Galehaven

A captain followed a real Rose Steps salt barge into Galehaven Smokehouse. At an 1120 × 760 close view, the test aimed at the wharf 75 CSS pixels off centre and sent six wheel deltas, changing both anchor and direction after the third. On `e31874e`, two first frames continued in the wrong direction, then the scale changed another 3.42% after the final input. The wheel now applies each delta from the displayed scale. Button and landmark travel retain their easing. A wheel update can use the existing active desktop render cadence until its first draw.

| Same trip | Previous camera | Current camera |
| --- | ---: | ---: |
| First rendered frame moved against the input | 2 of 6 | 0 of 6 |
| Further scale change over the next 450 ms | 3.42% | 0% |
| Maximum projected terrain-anchor slip | <0.01 CSS px | <0.01 CSS px |
| Wheel handler to next observed renderer submission | 1–2 ms | 1–3 ms |

The desktop captain dragged the board 114 px across and 33 px down. On a 390 × 844 reduced-motion viewport, a trusted Chrome input sequence dragged with one finger, added a second for a pinch, lifted that finger, and continued with the first. The remaining finger stayed anchored to within 0.01 CSS px. Both cameras held still after release. Both profiles then used normal motion to pick the moving hull during its real tide-8 arrival and retained Galehaven across the 2D/3D round trip. Gestures opened no selection and the browsers sent zero POSTs. A synthetic captain, orders and due tides were prepared through disposable local fixtures. Chrome emulation and renderer submissions do not measure physical touchpad acceleration, phone feel or display latency.

Run `npm.cmd run build:unified`, then `node tests/camera-journey.mjs --baseline --film` and `node tests/camera-journey.mjs --film`. The baseline uses the prior Git camera with the package's asset URLs. The local probe reads geometry and draw state. The film labels follow actual input events. The matched desktop clips are `outputs/camera-journey/before.webm` and `outputs/camera-journey/after.webm`. Omit `--film` for the regression alone. Related checks are `node tests/slip-company.mjs --navigation` and `node world/preview/board-space.mjs --check-only`.

### Cold touch check at Galehaven

Run `node tests/camera-journey.mjs --cold-hulls` against the unified Worker. Each case starts a fresh Chrome context and disposable freight fixture. CPU throttling begins before navigation. The captain drags, pinches, continues with one finger, then receives the Rose Steps barge at Galehaven on tide 8.

On the original live locator, the loaded ship was more than 4,500 screen pixels from the receiving camera at tide 7. After the pinch the first exposed hull-face hits at 390 px occurred 1,365 and 1,389 ms into the 1,520 ms approach. Toolbar occlusion and the viewport edge further shortened the window. At 4× CPU, all three normal-motion arrivals exposed a pickable hull. One trusted tap landed on it. Two used coordinates it had already left. With reduced motion at 360 px the settled vessel's center projected at x = −46. Waiting for a moving hull there expired as expected. The earlier kit timeout did not retain a frame trace.

The regression uses one normal zoom-out on phone. After the real tide-8 response it waits for a submitted frame with an exposed, frontmost market hull under a canvas pixel. It holds only that frame for trusted input, resumes rendering, checks the shared chart selection, then taps nearby land and checks its tile ID. Reduced motion exercises the docked vessel. Two consecutive four-case runs passed on Worker `7b9c1119d169` (360 and 390 px, 4× CPU, normal and reduced motion). All eight selected land tile 8 and sent zero browser POSTs. The desktop and phone navigation regression also passed. The fixture measures identification and picking; human reaction time, physical-device compositing and phone touch latency require a device playtest.

## Selecting the Reedbank salt loft

At tide 14, two local captains reopened the same roofed estate. Before this change, a click at desktop pixel (816, 532) and a touch at phone pixel (282, 465) both titled the building “Amber Dye Gardens” and outlined its parcel. At the same coordinates, the inspector now names the settled “Reedbank salt loft”, keeps the estate address above it, and marks the sill with four corner shoes. The marker is one 128-triangle mesh drawn only for direct building selection.

At 1120 × 760 and 390 × 844, each profile picked the roof, the neighboring quay approach, Brass Downs, the roof again and bare Amber ground. The phone ground tap (312, 465) remained on tile 48 and returned to ordinary estate inspection. Roof and quay each kept their place through a keyboard 3D/2D round trip. The reduced-motion sequence sent zero POSTs after setup and left both state reads identical. The normal-motion phone recording shows the direct roof-to-quay handoff. These were scripted Chrome inputs.

Run `node world/preview/canonical-campaign.mjs --busy-ward --yard-selection=before`, then repeat with `--yard-selection=after --film-selection`. The baseline loads the four relevant client modules from `de6503d`. Matched frames and the 2.7-second clip are under `outputs/reedbank-selection`. The new original mesh is authored in `world/coast-mesh.js`.

## Current-board packaged acceptance matrix

From the Windows checkout, run `node tests/current-board-matrix.mjs`. It builds the unified Worker once, then runs six checks serially in disposable storage. The default compatibility input is the distributed `d085ef00ff62` Windows ZIP. If it lives elsewhere, pass its path as the single argument. The check extracts only its Worker and SQL to a temporary directory. It needs the existing project dependencies, Git history and installed Chrome.

| Check | Observed result |
| --- | --- |
| Landfall and old browser state | A new touch captain filed, inspected and explicitly withdrew a landing at Alder Downs. Two concurrent orders opened the public ferry once. The legacy room and earlier solo IndexedDB save survived shared play and application rollback. Three invalid D1 binding configurations failed closed. |
| Earlier shared save | Two synthetic captains started on the archived Windows Worker. With a Fennec barge order still sealed, the current Worker reopened the same disposable store twice. The captain retained the order, the other captain had none, and every sea, charter and tide row compared equal. These reads occurred before a deadline. |
| Storm-delayed freight | At T22 Sirocco Slip showed a barred landing and unaided reopening at T26. A steward spent the raft on the repair. The barge sold for 5 at T23, and the late Rainward carrier kept a separate T14 delivery. Three overview–quay camera passes, wheel, pinch and drag preserved the inspecting captain's state at 390 px under 4× CPU emulation. |
| Cut supply | At T73 the inspector traced Border Crown’s disconnected holding without showing another captain the private supply trace. At T82 a 390 px tap could inspect the five-store alternate landing. Inspection sent zero writes. A separate matched rules branch resupplied D5 on T83 when the landing succeeded. |
| Review and withdrawal | Graphics-free chart at desktop and 390 px, actual 200% desktop Chrome zoom, and 390 px touch each preserved focus and selection. Preview and Escape filed nothing. Only explicit confirmation and withdrawal submitted orders. |
| Late return across views | The losing pitch bidder opened their T5 missed receipt at T7, inspected Cairnwick and switched to Amber Strand on the 360 px graphics-free chart. The other player reopened the T9 paid receipt at T11. Return inspection sent zero POSTs and preserved the D1 world revision. |

This run used local Worker SHA-256 `fad65a03450a6295b1ad225f00884529db320017e4ca4b1475a5a62b3844a55d`. Human comprehension, real-device touch, mobile Safari and assistive technology still need hands-on play. Hosted gates are separate: verify supported isolation and restoration of both Google session/table storage and world storage, and verify two independently consenting Google accounts can resume their own charters at the real origin. The local rehearsal advanced due tides on visits in disposable fixtures. It establishes no unattended hosted behavior.

## Returning to a disputed pitch bid

Two synthetic captains booked the one funded Cairnwick–Fennec consignment through the normal map on tide 4, then closed their browser profiles. Before the change, the unsuccessful captain returned on tide 7 to an unmarked map. Visiting Cairnwick showed only “Yard refills T8.” The private receipt recorded a missed bid on tide 5.

| Return | What the captain could establish |
| --- | --- |
| Pending, before tide 5 | The map reopened at Cairnwick with the selected passage, “filed for T5” and an explicit withdrawal button. Inspecting it kept the order filed. |
| Missed on tide 5, back on tide 7 | An opened letter showed “Pitch bid missed” and “T5 · No charge.” One tap opened the yard comparison. It showed the missed bid alongside the live refill tide. Closing the inspector put the letter away for that visit. The receipt contains no rival, source or cause. Cairnwick is the inspection destination for both pitch yards. |
| Paid on tide 9, back on tide 11 | The other captain reopened at Fennec Pans with a one-keg receipt and two credits paid. Reloading preserved the balance and the settled vessel state. |

Run `npm.cmd run build:unified`, `node tests/return-pitch-bid.mjs`, `node tests/chart-booking-access.mjs`, and `node --test world/winter.test.mjs`. The first browser check used reduced motion, 390 × 844 touch emulation and Tab/Enter at actual 200% Chrome page zoom (632 × 377 CSS pixels). Return and inspection sent zero POST requests. The second check also exercised the graphics-free chart on desktop and at 390 px. Both used the packaged local Worker, synthetic identities and disposable D1 storage. Captures are in `outputs/return-pitch-bid/`: `before.png` and `after.png` show the same tide and yard, and `return-mark.png` shows the initial phone view. Unaided player comprehension and physical phones remain untested.

## From a broken standard to a supply decision

Selecting a cut-off coastal holding traces one missing connection on the chart and with the existing 3D supply cord. The tile inspector names the gap, its public holder, and the reader's current upkeep. It offers inspection of a second crossing when the chart has one. A bid uses the current landing inspector's crew and fee. On an underfunded crossing it instead shows the minimum credible bid and the stores held. An exposed crossing includes the forecast strength loss when supplied by the server. Inspection only changes the selected tile.

| Campaign state | Observed decision |
| --- | --- |
| Tide 73, Border Crown | The old inspector stopped at “Cut off.” The new trace connects Hearth Quay through Tern Spice Gardens (D4, held by Pearl Company) toward Sable Downs. The reader had 1 store, needed at least 6 for a credible challenge, and owed 2 stores per tide in upkeep. Keyboard inspection reached D4 in 3D. The previously filed pitch run and watch remained intact. |
| Tide 73, new merchant on the same save | Tapping Sable Downs showed the public owner. The merchant received neither a supply cord nor a crossing quote for Border Crown. The second established captain's state response stayed identical across Border Crown's private filing. |
| Tide 82, Winter Company on the later campaign branch | D4 had no legal landing. The alternate at Alder Weald (C4) quoted a three-crew challenge costing 5 of the captain's 6 stores. A 390 px tap selected C4 and revealed the ordinary enabled 5-store challenge. The browser sent zero POST requests during inspection. |
| Tide 83, separate rules comparison | From copies of that tide-82 state, the C4 challenge succeeded and resupplied Cairn Roads (D5). Waiting left D5 cut off. This outcome used regular settlement with that fixture's opposition. |

Run `npm.cmd run build:unified` then `node tests/crowded-standards.mjs --crossing`. Matched captures are in `outputs/sable-supply/before.png` and `outputs/sable-supply/after.png`. The reading covers a single intervening landing or the published Alder ferry closure. More distant breaks may require several decisions. Physical phone input and unaided player comprehension remain unverified.

## Reading a crowded coast at tide 73

The four captains in the seeded 42-tide freight campaign reached tide 73 with 18 occupied tiles, two salt loads at Rose Steps and an open Fennec pitch berth. In the packaged game at `4f262cc`, the chart used the same flag silhouette for every holder. Border Crown's five flags looked alike even though the inspector reported that only Hearth Quay and Alder Downs were supplied. Three outer holdings were cut off.

The chart now gives the reader's supplied land a pale forked standard and solid border. A hanging, broken-staff standard and dashed border distinguish their cut-off land. Other kingdoms retain their own colors and triangular standards. The native place index and hover titles name the public holder, or state the reader's own supply condition. Only the existing private `me.supplied` list determines that condition.

In the exact local Worker, two independent synthetic accounts visited Rose Steps, Cairnwick and Crownleaf, then selected a holding. Border Crown reached cut-off Sable Downs by keyboard at 1120 × 760. Winter Company tapped its sole supplied holding, Alder Weald, at 390 × 844. Selection survived the trip into 3D and back. The test compares the actual flag paths and computed solid/dashed border styles. After Border Crown filed a Cairnwick-to-Fennec booking and posted a watch at Alder Downs, Winter Company's entire state response was identical to the one it received before the filing. Its chart named rival owners and exposed no rival supply statuses. Viewing and switching the chart preserved the filed orders.

Reproduce with `npm.cmd run build:unified` and `node tests/crowded-standards.mjs`. Matched playable screenshots are in `outputs/crowded-colours/before.png` and `outputs/crowded-colours/after.png`. The fixture uses resolved simulator outcomes in disposable D1. Physical touch, screen-reader speech, and recognition by an unaided player remain open checks.

## Cairnwick pitch arriving at Fennec Pans

The existing Cairnwick loading skid shows the pitch leaving the snowy cookhouse. On `f4d63f8`, the team disappeared at the Ochre lift as the delivery settled. In the revised scene it slows beside the receiving skids, the hooped keg slides off the saddle, and the team steps away empty. The keg stays at the lift while the pitch is available for use. The empty skids remain after the lift consumes it. The motion lasts 1.18 seconds after the existing trip animation. A cold visitor or a captain using reduced motion sees the settled model immediately.

| Packaged local check | Observed outcome |
| --- | --- |
| Two independent synthetic captains | A keyboard booking at Cairnwick loaded pitch on tide 5, passed Warden Steps, Bell Skerry and Sirocco Slip on tides 6–8, and reached Fennec on tide 9. The other captain booked salt from Fennec on tide 8. The hauler received 2 credits and had no cargo aboard. The second captain kept their salt cargo and saw the same publicly lined lift on a fresh 390 × 844 profile, without the hauler's receipt or unloading animation. |
| Actual use | The next harvest had room and consumed the lining on tide 10. The public lot count advanced to 1, the empty skids remained, and the pitch hauler still had 2 credits. |
| Camera and rendering | The transfer played at inspection and medium zoom. Headless local Windows Chrome, 1120 × 760, one 1.2-second stationary approach sample per view: before 38.9 / 38.7 draws/s, after 40.6 / 39.8. These are short local observations before settlement. The nine skid timbers add 72 triangles to the existing lift batch. The primed keg adds one 116-triangle mesh while present. Reduced motion drew zero frames in a 450 ms settled foreground interval. |
| Regression | All 17 winter tests passed. The packaged booking-return check passed at Winch, Plait and Cairnwick with 390 px touch/WebGL and keyboard/no-WebGL. No page errors in the handoff runs. Physical phones and unaided player recognition remain untested. |

Run `npm.cmd run build:unified`, then `node tests/fennec-handoff.mjs`. Use `--medium` for the wider approach, `--still` for the delivering captain's reduced-motion flow, and `--detail --film` for the close recording. The test books ordinary orders against disposable Worker/D1 storage and advances only fixture deadlines. Its browser and Worker close on exit.

Real gameplay evidence is in `outputs/fennec-handoff/`: `pitch-to-the-pan.webm` (3.5 s), `cairnwick-loaded.png`, matched `before-close-t9.png` / `after-close-t9.png` and medium views, and `public-lined-390.png`. Original procedural art is in `world/coast-mesh.js` (Fennec skids) and `world/winter-mesh.js` (pitch parcel and pack team). The handoff timing and model placement are in `world/coast-camera.js`.

## Keyboard return from the chart to a port

On `cda5174`, activating the Cairnwick landmark with WebGL disabled left keyboard focus on the mark while the inspector opened. Closing the inspector attempted to focus the hidden 3D canvas. The chart now focuses the selected port heading on inspection. Close returns to the actual landmark or the chart index, depending on how the player entered. At 390 px, suppressing scroll on return left the landmark center at x=484, outside the viewport. Normal focus scrolling brings it back on screen. The 3D path continues to return control to the playable canvas.

Run `npm.cmd run build:unified` followed by `node tests/chart-booking-access.mjs`. Two fixture captains on the packaged local Worker produced a booked Marsh net boat and a dust-delayed Red Notch crossing. Both marks exposed the concrete reason in their accessible names. In each of four Chrome runs the reader inspected Cairnwick, cancelled a quote with Escape, deliberately confirmed a pitch run and withdrew it. The two WebGL runs also kept the selected station and filed order through both view switches. Keyboard-only chart runs with WebGL disabled checked both landmark and index return at 1264 and 390 CSS pixels. Native Chrome page zoom in a disposable profile doubled the pixel ratio (1 to 2) and halved the viewport from 1264 to 632 CSS pixels. The confirmation remained reachable at 632 × 377 and on the emulated 390 × 844 touch screen. Tests check the accessibility tree and actual focus. Screen-reader speech and physical phones remain unverified.

## Cairnwick's ice runner

At the original station camera on `a3b0ee2`, the loaded private sled overlapped the stock rack. A settled ice delay left the sled in its ready pose. The packing way now sits below the rack between wind-cut banks. The same closed pitch keg has an iron hoop, lid seam and bung in the rack, loading animation and sled. On the captain's first witnessed hold the sled plants its iron brake over 370 ms. On a cold visit or with reduced motion the brake is already down. It lifts during the next actual movement. The existing Blue Gate lights still show the crossing forecast for a new booking.

The reference for the shelf, stock and runner was the previously reviewed ThinMatrix HomeGrown devlog WTUB5HXJs94 at 5:08 and 8:34: keep the work side open and give the working object an unmistakable pose. The kiln, pitch sled, cut blue ice and painted wood remain original Crownreach geometry. Art source: `world/winter-mesh.js`; staging and motion: `world/coast-camera.js`.

Run `npm.cmd run build:unified`, then `node tests/cairnwick-runner.mjs --film`. Local Chrome booked the runner with the keyboard on T7, loaded on T8, showed a settled hold on T9, crossed to Blue Gate on T14 and paid two credits on T15. The balance survived a reload. Two mouse clicks on the sled cargo and kiln opened the station, as did the cargo tap in a fresh 390 × 844 reduced-motion profile of the same captain. In the stationary 1120 × 760 view, the 1.2 s draw-counter sample measured 30.7 frames/s before and 29.7 after; neither run drew an idle frame over the 450 ms reduced-motion sample. These are local renderer samples, not physical-phone performance or a perceptual recognition study. The six packaged booking-return checks and all 17 White Reach rules tests passed.

Fixed-camera captures at the same numbered tides are in `outputs/cairnwick-runner/`, including `before-held.png`, `after-held.png`, `held-390.png` and the 2.5 s `freeze-departure.webm`. Baseline images came from the earlier build with `--baseline`. The three distributed ZIPs retained their recorded SHA-256 digests.

## Returning from a changed quote on a phone

At 390 × 844, pressing Confirm on terms from the previous tide moved focus to the document body in all six cases on `931edbc`. This affected the Alder Rope Stage lift, Sedge House commission and Cairnwick pitch run in both the 3D touch view and the keyboard-operated chart with WebGL disabled. Cancelling a fresh quote already worked.

The shared slip now gives an expired quote one visible **Review choices** button. It fills the action row (198 × 44 CSS pixels in 3D, 200 × 44 in the chart, previously a 44-pixel-wide arrow). All six changed quotes put focus on this action and returned to the originating control on activation. None filed an order. Deliberately confirming a fresh Cairnwick quote afterward filed a pitch run in each view. The separate Rainward manifest test reached Marsh and Alder and settled the net delivery on tide 8. All 39 Rainward and White Reach rules checks passed.

Reproduce with `npm.cmd run build:unified`, `node tests/booking-return.mjs --capture`, `node tests/rainward-receiver.mjs` and `node --test world/jungle.test.mjs world/winter.test.mjs`. The integration test uses the packaged local Worker, disposable D1, reduced motion and an emulated Chrome phone. The fixed-view Sedge House captures are `outputs/booking-return/before-390.png` and `outputs/booking-return/after-390.png`. Physical touch and screen-reader speech remain unverified.

## Following a Rainward net boat

The Tide 6 Sedge House manifest at `49b4b93` named Marsh Net Loft as the destination of a hawser, but its only inspection control took both a keyboard player and a touch player to Alder Rope Stage. Opening the same cargo now offers the net frame and its arrival tide first. The public Alder rack remains available for comparison. Its label now uses the full button width and takes one 44 px row on the 390 px view.

Run `npm run build:unified` and `node tests/rainward-receiver.mjs --capture`. The exact Worker is exercised with local D1 and a synthetic captain. The fixture files a real commission and dispatch, then opens a fresh browser context on each return. Desktop keyboard and 390 px emulated touch each inspected Marsh and Alder from the same hold. Keyboard focus reached the selected map heading. Both visits preserved the complete captain view, and T8 delivered one net to Marsh and one credit to the captain. The two reduced-motion phone captures are `outputs/rainward-receiver/before-390.png` and `outputs/rainward-receiver/after-390.png`. Physical touch hardware and screen-reader speech were not exercised.

## Rainward’s Shell Stair

The coast already distinguishes productive estates from the links that supply them. Ochre’s pans have different reserves and shore access. White Reach’s pitch sites replenish on different schedules and can ship by sled or cutter. In Rainward, the two shoals below Sedge House had the same terrain and no effect on local freight. New full-atlas worlds now have a shell-limestone spine through the western shoal at column −2, row 8. It connects the yard to the existing Heron Sill.

On the deepest two ebbs of an eight-tide cycle, a porter can cross with one finished hawser for one store. The reed ferries can carry two, run through every tide and charge no stores. The 3D stones show water now. The yard and sill show the next boarding and expected arrival. Alder’s existing space, price and credit limits apply to both journeys.

| From the same Tide 9 save | Shell Stair | Reed ferries |
| --- | --- | --- |
| Boarding at T10 | Heron Sill | Sedge House |
| Carrier fee | 1 store | 0 stores |
| Actual delivery at Alder | 1 coil, 2 credits, T11 | 1 coil, 2 credits, T12 |
| Stores after ordinary income, stocked quay | 6 | 6 |

The packaged Worker rehearsal used Chrome with disposable D1 storage. A fixture captain fitted the drying loft, then commissioned a coil using the normal map entry and keyboard at 390 px with reduced motion. The T9 store was closed and copied for comparison. Desktop sessions reviewed and confirmed their quotes, then cold-reopened with their sealed choices. Both paid once. In the rules test, starting with one store left the porter’s captain one store behind the ferry captain after boarding. With zero stores the free ferries remained legal. The opportunity recurred one full cycle later.

Historical worlds from `0f8e4ee` kept their former passages after re-opening and restoring. Coast IDs, adjacency and Rainward chart data match `e2660fa`. In the offline restore tool an active Shell Stair shipment requires its terrain edition. A stripped archive failed before writing to the destination, the intact archive restored, and a second restore could not overwrite it. Roll back the executable with a matching pre-change snapshot in fresh storage. Running old code on an in-progress new-world portage was not tested.

From the checkout run `npm run build:unified`, `node tests/shell-stair.mjs --capture`, `node tests/playtest-editions.mjs` and `npm run world:test`. The world suite passed 171/171. The packaged entry-point regression also preserved solo and legacy saves, sealed two concurrent orders, rejected three incorrect bindings, and recorded zero browser errors. The synthetic desktop and phone sessions establish local behavior; physical-phone use and unaided route discovery remain untested.

`outputs/shell-stair/awash-T9.png` and `outputs/shell-stair/exposed-T10.png` show the same riverbank. The T9 booking screenshots for both choices are alongside them. Original geometry and paint are in `world/jungle-mesh.js`, with the route trace and moving porter in `world/coast-camera.js`.

## Keeping the coastline in view

In the tide-22 Sirocco campaign, a steward used the paper chart to visit the granary parcel and Reedbank market, then moved between the 3D overview and the working quay. At the wide camera scale the whole world already fit, but the close camera’s world-coordinate limits still allowed most of it to be pushed offscreen. The regional labels remained pinned to the screen edge, far from their terrain.

| Actual terrain anchors inside the usable phone chart | Previous camera | Revised camera |
| --- | ---: | ---: |
| Centered overview | 8 of 8 | 8 of 8 |
| Right-hand pan limit | 1 of 8 | 8 of 8 |
| Right-hand limit followed by upper limit | 5 of 8 | 8 of 8 |

The count uses the geographic ends of the chart’s leader lines (390 CSS px across, y between 88 and 772). The limits are measured in the fitted chart’s own axes. At full overview a captain can move its center roughly 14 percent of the view in either direction. The extra restriction relaxes continuously below full scale and drops away below 70 percent. Gesture tracking, tile dimensions, artwork and the camera used for a close inspection are unchanged.

**Matched timing.** Windows, Intel Core i9-14900KF, headless Chrome 158.0.8127.37, 390 × 844 touch viewport and CDP 4× CPU slowdown. Three overview-to-quay approaches per build used the same local Worker campaign, motions enabled. Actual canvas draw intervals were sampled by observing the renderer’s frame counter. All six median intervals were 33 ms. The 90th percentiles were 34/35/34 ms before and 34/34/34 ms after. The result is better orientation at similar timing on this machine. CPU throttling does not emulate a physical phone GPU or its thermal limits.

**Intent and input.** Repeated keyboard pans stopped within one CSS pixel at the boundary. Wheel, pinch and one-finger drag at the quay kept the same selection and left the captain’s full response unchanged. Returning from the 2D chart selected Sirocco Slip. The other captain’s public signal and a refresh kept that selection. The steward then tapped the repair order and closed the window. The merchant sold for 5 credits on T23. The reopened local Worker returned the same settled state. The independent coordinate check measured 0.28 px maximum drift during eased desktop wheel zoom. Final wheel, touch drag and moving pinch-midpoint errors were below 0.01 px away from the bounds. Both sizes passed the 120-tile and 325 shared-corner checks. Human wayfinding and physical-device input remain untested.

Run `npm.cmd run test:unified-package -- --first-watch`, `node tests/slip-company.mjs --navigation --candidate-proof`, and `node world/preview/board-space.mjs --check-only`. For a comparison, build the unified Worker from `8f5fd1a` in an isolated checkout and run the same itinerary harness against that artifact with `--baseline-proof`. The Worker regression recovered a legacy room, preserved the prior solo save, processed two concurrent orders and rejected three incorrect bindings. The before and after images use the same tide and input at the right-hand limit: `outputs/harbour-navigation/before-edge.png` and `after-edge.png`.

## The timber choice at Sirocco Slip

A merchant whose barge is held can hoist a public tow signal at the slip. Hoisting keeps the camera on the boat. The banded timber arms bar the landing and a hollow diamond rises when help is requested. If someone uses the only raft to repair Reedbank, the arms lift clear of the channel. If the raft goes to the cooper, a suspended cask marks the sale and the landing gives the unaided reopening tide. Red Notch’s dust closure is explicitly named so it can be distinguished from the barge closure at the same tide. The signal discloses only that a barge is waiting.

Three runs began on the ordinary tide-4 coast. The crown built an estate granary and the merchant ran Rose salt by barge, selling for five credits on T8. A third captain arrived on T10 while the Heather League had its pitch cutter under way. The newcomer commissioned Rainward cord and sent it by meander, delivering one coil on T14. The merchant booked a second load on T18 and hoisted the signal from the blocked landing on T22.

| The steward’s T22 order | Opening for all barges | Merchant’s second salt payment | Steward’s timber payment |
| --- | --- | --- | --- |
| Sell the raft | T26, natural recovery | 5 credits on T26 | 3 credits |
| Lay timber | T23 | 5 credits on T23 | 0 |
| Lay timber against a competing sale order | T23 | 5 credits on T23 | 0 |

Both uses cost the successful crew one store and the tide’s order. In the contested run the late captain retained the same stores and credits as in the single-repair run. The second salt delivery expanded Reedbank’s rack in all three worlds. This comparison establishes an opportunity cost and a separate opening for the third captain under one weather sequence. How often strangers would help remains untested.

Reproduce with `npm.cmd run build:unified`, then `node tests/slip-company.mjs --capture`. Founding, earlier voyages and the third claimant use authenticated requests to the locally packaged Worker. The merchant hoists by keyboard in desktop Chrome and the steward chooses the timber tender by touch in an independent 390 px profile. The steward closes before settlement. The only change in the other captain's response when hoisting was the public signal bit. Filing the sealed tender left the merchant’s entire response unchanged. On each branch, closing and reopening the Worker on the same disposable D1 storage reproduced the merchant’s T23 state. Repeated reads preserved the final receipt. The harness advances due times.

Local evidence is in `outputs/slip-company/` under `signal-and-sale.webm`, `sale-T23.png` and `repair-T23.png`. Original timber, hoist and cooper’s cask geometry is in `world/coast-mesh.js` (`slipDayboard`). The mark uses one static mesh when relevant. Rules and save fields are unchanged. The edition regression checks both a new world and a restored `0f8e4ee` coast with 22 distinct settled tides each. Physical-phone input and human play remain untested.

## A parish keeper's harvest

At tide 4 a landless merchant at the same mooring could book Rose salt or contest Alder Weald (tile 35). With the same Tern crown, weather and NPCs, the freight captain took the sheltered barge. The parish captain committed two crew to the holding, then spent five stores and the tide-6 order on a granary. In the previous build the granary reported the neighbour it helped for one tide. On returning to the building the refill count had already replaced that evidence.

| Tide 8 | Freight captain | Parish keeper |
| --- | ---: | ---: |
| Supplied holdings | 0 | 1 |
| Trade credits | 5 | 0 |
| Stores / standing | 6 / 0 | 12 / 5 |
| Public lots at Tern | 1 | 2 |

One point of the keeper's standing came from grain issued to the neighbouring crown during the surge. The table reports total standing, including that earned from holding supplied land. The keeper and the beneficiary now see a tied sheaf on the granary and can follow **Visit harvest** to the field it supplied. The note records the actual tide. It still reads T8 on reopening at T13, after that event has fallen out of the four-tide journal. Another captain can see the public rack but receives neither the private service record nor the reserve count. Losing the title or moving the crew clears the mark on the old walls. Existing granaries can acquire one on their next qualifying service. Earlier grants are not reconstructed.

In both branches a new merchant at T9 had four relief offers, then loaded an actual packet and finished at Mother-of-Pearl Light on T12 for three stores and two standing. Two territorial approaches were open to that merchant on the parish coast and three on the freight coast. This fixed opening compares distinct accomplishments. It does not measure the frequency of productive parishes on other starts or human strategy preferences.

Reproduce with `npm.cmd run build:unified` and `node tests/parish-harvest.mjs --capture`. Founding, initial orders and the late packet were scripted through the packaged Worker. The granary was built using the map's keyboard controls. Desktop keeper and 390 px touch beneficiary followed the field from the cold-reopened local D1 coast with reduced motion. The field visit left both order slots empty. The test advances only disposable deadlines. The field mark adds static geometry to the existing building mesh and uses an optional record per building. Economics, construction prices and order limits are the existing rules.

Fixed-camera local views: `outputs/parish-harvest/before-service.png` (T7), `outputs/parish-harvest/returned-steward.png` (T13) and `outputs/parish-harvest/recipient-phone.png`. Original sheaf geometry and its ink silhouette are in `world/coast-mesh.js` and `world/house-view.js`.

## Windows playtest · strategic passages edition

The packaged game is revision `257f0d4`. The Windows x64 ZIP was written on 2026-12-03 at 14:47:47 UTC. Its 51,783,631 bytes have SHA-256 `5e85770708fe0b8dc06a946ef50fe830b5901cdead841abc40f048bf60c857c7`. The full Worker hash printed inside **Start here.txt** is `d085ef00ff62fbcfcd1b27474b9a39a916178a54ecc30c7b293360cd54d74b85`. The original and earlier visual editions retained their recorded SHA-256 hashes. Each edition keeps one ZIP and a starting screenshot.

**First play.** Extract `outputs/windows-playtest/editions/d085ef00ff62/Crownreach-Windows-x64.zip` and double-click **Play Crownreach.cmd**. Found a merchant and visit **Regions → Ochre March → Rose Steps**. Compare the ridge and barge arrival tides before confirming a salt load. To play a second captain, type **2** and press **Enter** in the launcher. Finish with a blank **Enter** or close both maps. This is a disposable session on one PC.

| Extracted kit check | Observed |
| --- | --- |
| Desktop launch | The kit ran outside the checkout using Node 24.22.1 and installed Chrome 158.0.8127.37. Two isolated captains founded charters from the ordinary 3D map. |
| Voyage | At T4 Rose Steps offered a ridge arrival at T10 with three tides of dust delay and a barge arrival at T8. Review left the order empty. The confirmed barge loaded at T5 and paid five credits at Galehaven on T8. |
| Public improvement | The second captain reviewed the two-store pack shed, filed it, and recovered the sealed build after a browser reload. Both saw the settled shed and later the storm gallery; only the carrier received the salt receipt. |
| Shutdown | Closing both game windows ended the launcher successfully. The packager removed its staging and extracted runtime directories. |

The voyage used ordinary 45-second tides (three minutes from T4 to T8), local test identities and browser-driven input. The archive includes the moving-unit pick correction, both Tamarisk bay fittings, and the strategic passage marks. The moving-hull edge measurements are recorded in **Selecting moving freight at the edge of the map**. This packaging run exercised the gallery branch and a sheltered voyage. Physical-phone input, a clean second Windows PC and hosted sessions remain unverified here.

**Prior-save read.** The compatibility rehearsal extracts only the two Workers and their SQL from the previous and current ZIPs. It founds two captains with the older edition and seals a Fennec barge order, closes that Worker, then opens the same disposable D1 storage with the new edition. Its first read preserved the saved world bytes, both seats and the pending order. Concurrent visits settled the loading and one five-credit sale on T8. A repeat read left the settlement intact. Only this compatibility rehearsal moved deadlines directly.

```powershell
node tests/kit-save-reopen.mjs outputs/windows-playtest/editions/c9f3e9e7fd84/Crownreach-Windows-x64.zip outputs/windows-playtest/editions/d085ef00ff62/Crownreach-Windows-x64.zip
```

## Reading public passages from a distance

Open the 2D chart or use the telescope for the strategic 3D overview. Choose **Show regions** if following a shipment. Three approaches show a public condition. Select a mark to inspect that same place in 3D.

| Approach at tide 6 in the fixture | Chart mark | What the captain can act on |
| --- | --- | --- |
| Red Notch | Dashed path and hourglass | The next ridge cart waits one tide for dust to clear. Compare the barge before booking. |
| Blue Gate | Solid path and arrow | The next sled crosses on schedule. The mark reports the crossing for a new booking. |
| Kingfisher Bend | Dotted path and gate | A loaded net shipment has taken the Marsh boat. The Alder ferries still run. |

Two independently signed local captains saw the same conditions. Filing the Marsh order on tide 5 left the other captain's state and route signs identical. The public booking appeared after the tide settled and loaded the cargo. Only the carrier could see its private manifest.

Run `npm.cmd run build:unified` followed by `node tests/passage-signals.mjs --capture`. The exact local Worker ran with disposable D1 storage. Desktop keyboard and 390 px Chrome touch emulation each followed all three paper marks into their 3D scenes. In the wide 3D view each mark had a hittable center and a target at least 44 px square. Wheel, pan, chart drag and inspection filed zero orders. Choosing the ridge journey and confirming at Rose filed one. The phone profile used reduced motion.

Same-tide captures are `outputs/passage-signals/overview.png` (paper chart), `outputs/passage-signals/red-notch.png` (the selected crossing), and `outputs/passage-signals/phone-overview.png` (3D overview). Coverage is limited to these three approaches. Physical-device input and recognition by a first-time human player remain open.

## Reinvesting freight earnings at Reedbank

Follow a salt shipment to its paid landing at Galehaven. When credit room could limit a subsequent salt sale and Reedbank has a legal public rack project, the existing link to Amber Dye Gardens now shows the project, its cost, the order it takes, and the extra public rack. Visiting Amber only inspects the parcel. The build button there files the order. The trader can still compare hauls or leave.

Both packaged Worker campaigns began on T4. The carrier earned its way to 7 of 8 credits. A second captain entered on T12 and wove Rainward freight alongside Heather League. On T18 the market return previously hid the public works link while following a paid shipment. The matched choice used the existing price and one order per tide.

| T18 choice | Public racks on T19 | Next Red Notch sale | Account on T22 |
| --- | ---: | --- | ---: |
| Keep the money and book salt | 5 | T21, bid 4, paid 3 | 8 |
| Spend 1 credit and 1 store on the drying floor, then book salt | 6 | T22, bid 1, paid 1 | 5 |

Both captains' views reflected the additional rack after the floor settled. The builder could inspect the floor and its available roof upgrade on the map. Both branches finished with six stores after ordinary tide income. Prices, credit limits and construction rules are the existing ones. This one market sequence establishes the cost of missing a sailing window; other tides can clear at different prices.

Reproduce with `npm.cmd run build:unified` and `node tests/four-region-circuit.mjs --reinvest --capture`. Desktop keyboard followed the cargo and inspected the project before filing. A separately signed local 390 px Chrome profile saw the public capacity and construction stage after both browsers and the Worker cold-reopened at T22. Filing left the other captain's view identical before settlement. The counterpart's later orders were scripted. Screenshots from actual play are `outputs/freight-reinvestment/offer.png` and `outputs/freight-reinvestment/floor.png`.

## A four-region freight campaign

Two isolated Chrome captains played the local unified Worker from its fresh opening at tide 4 through tide 30. The first sent White Reach pitch to the Fennec lift, then hauled salt over Red Notch to Galehaven. The second worked the Crownleaf loom in Rainward, shipping nets to Marsh or cord around the bend to Alder when those outlets could take it. Heather League selected and settled its own freight. Both runs used the same policies. Only the weaver's arrival moved, from T4 to T12.

| Observed through T30 | Both arrive T4 | Weaver arrives T12 |
| --- | --- | --- |
| Fennec pitch delivery | T9, 2 credits | T9, 2 credits |
| Galehaven salt sales, total bids / actual credits before loading costs | 5 sales, 16 / 16 | 5 sales, 21 / 16 |
| Weaver's first fee | T8, 1 credit | T16, 1 credit |
| Weaver's deliveries to Marsh / Alder | 3 / 2 | 2 / 2 |
| Heather League deliveries | T9, T16, T27 | T9, T13, T27 |
| Extra catches recorded by the fishery | 4 | 3 |

At T18 in the late-arrival run the salt carrier held 7 credits. Loading cost 2, so the 8-credit account could receive 3 more. Galehaven's displayed spot bid was 0 at booking, its settlement bid was 4 at arrival on T21, and its next spot bid was 1. Previously the button showed only the loading cost, and the receipt said “Sold for 3.” The review now shows the room after loading when it can constrain the sale. A limited receipt shows the settled bid, actual payment and account limit. The public spot bid can still change in transit. Across both runs the same ten sales settled for the same amounts before and after the display change.

Run `npm.cmd run build:unified` followed by `node tests/four-region-circuit.mjs --capture`. Chrome used two independent synthetic sign-ins and reduced motion. Touch commissioned the first weave at 390 px, and a desktop keyboard reviewed and confirmed the near-limit salt shipment. Remaining orders were selected by scripted policies and filed through the packaged Worker. At T13 both browser contexts and the Worker closed; each captain recovered the exact prior view from the same disposable D1 on reopening. Concurrent player reads advanced due fixture tides, and replayed reads preserved settlement. This covers two entry timings on one chart. It does not measure human preference, real phone usability, hosted identity or unattended scheduling.

Local screenshots from those actions are `outputs/four-region-circuit/review.png` (Fennec, T18) and `outputs/four-region-circuit/receipt.png` (Galehaven, T21).

## Tamarisk Well · a second-stage public loading bay

On a newly founded four-region coast, choose **Regions → Ochre March → Visit Tamarisk Well**. Build a pack shed for two stores and one crew order. Once it stands, any free captain can propose one permanent fitting for the same bay, also for two stores and one order. Review the effect and confirm. A losing simultaneous proposal spends nothing. Only the settled fitting appears on the map. Existing worlds keep their original Tamarisk construction, including pending builds and the original cistern. Custom curing contracts keep their original exclusions.

All three designs use the same one-lot reserve from actual Fennec overflow or a paid pitch lift. The shed continues to serve Rose Steps. Ridge and barge travel, prices, producer caps and competition for the public rack use their existing rules.

| Equal-time public supply at Rose Steps | Basic shed | Storm gallery | Loading derrick |
| --- | ---: | ---: | ---: |
| Two booked loads emptied the rack before dust on T14 | 0 | **1** | 0 |
| One booked load left one lot before clear weather on T19 | 1 | 1 | **2** |

A gallery keeps the covered passage working through dust when the rack is empty. A derrick can move its reserve into the second space in clear weather. Each release consumes the reserve. The successful late merchant in each favorable rules fixture still booked transport and completed a sale at Galehaven.

Three packaged Worker/D1 browser campaigns each used two independently signed synthetic accounts. One captain booked Frost-to-Fennec pitch. A later captain built the shed, compared the fitting terms on a 390 px touch screen, and confirmed the chosen proposal. Both browser profiles closed and the Worker restarted with the same disposable D1 before the upgrade settled. The sealed proposal remained private, both captains saw the settled stage, the pitch paid two credits, and the cart delivered salt to the reserve on T11. A desktop click selected the cart next to each model. The phone kept the same selection through a 2D/3D round trip. The live gallery trial measured 185 px of dray movement and wheel-anchor drift of 0.19 px on desktop and 0.26 px on emulated touch. Neither a physical phone nor an unaided human strategy comparison was part of this run.

[Three fixed-camera tide-10 views](outputs/tamarisk-shed-bay/tamarisk-progression.png). The original mesh additions are in `world/coast-mesh.js`, batched with the existing shed and using its tile picking. The rules and stage names use the built-in regional construction catalog in `world/regional-catalog.js`. Both stages reuse existing item marks. These are authored site fittings.

```powershell
npm.cmd run build:unified
node tests/tamarisk-shed.mjs --capture
npm.cmd run world:test
node world/preview/canonical-campaign.mjs --lift-reserve --dray-yard --fit-dray=gallery
npm.cmd run test:unified-package -- --first-watch
```

## Selecting moving freight at the edge of the map

On Windows Chrome 158.0.8127.37 at 390 × 844, the visible blue cover of the arriving Rose lighter moved about 37 CSS pixels in one paint between sampling the target and delivering the touch. The page did not scroll, and the contact coordinates still matched the sampled coordinates. The older picker also waited until release, so even a good press could lose a moving cart or select a passing vessel instead of the underlying tile.

Mouse and touch now retain the actual face under a valid press. A drag, pinch, cancellation, removed target or release outside the map cannot confirm it. On otherwise empty water, touch can test the preceding two painted rigid freight poses for up to 85 ms, with displacement capped at one projected bounding diameter and 48 CSS pixels. A camera revision invalidates the older pose. The test uses the mesh itself; the bound only rejects implausible movement. Reduced motion uses the current picture. The renderer records six reusable transforms across the two units and schedules no additional frames.

| Matched controlled inputs | be7c828 | Current |
| --- | ---: | ---: |
| Unit under the press, moves away before release | 0/24 | 24/24 |
| Neighbor or water under the press, unit moves into the pixel | 0/24 | 24/24 |
| Drag back to start or explicitly cancel, with no selection | 12/16 | 16/16 |

These are trusted browser inputs over two deliberately separated poses from the real paid lighter journey and the working Tamarisk dray. Each moving-target row covers both units, real desktop Chrome mouse and emulated 390 px touch, two camera spans (6 and 10), and the center and four pixels inside both sides. The counts measure these challenging cases, not a human hit rate.

In the ordinary unpaced T18 unloading sequence, the corrected phone run sampled the cover at (366, 189). By finger-down 34.5 ms later it was at (331, 199); a current-frame ray saw water and the actual tap selected the lighter. The sling, landing, adjacent structures, keyboard selection and the T19 cold return also passed. Separate input checks accepted a just-painted water pixel and rejected the same target after expiry and with reduced motion. The live dray moved 185 px on desktop. Repeated mouse-wheel zoom held the anchor within 0.40 CSS px during easing; moving pinch midpoint drift was below 0.01 CSS px in emulation. Using the relay control or turning the wheel stopped following without changing the filed shipment.

Run locally from the checkout:

```powershell
node world/preview/canonical-campaign.mjs --busy-ward --contact-study
node world/preview/canonical-campaign.mjs --lift-reserve --dray-yard --contact-study
node world/preview/board-space.mjs --check-only
npm.cmd run test:unified-package -- --first-watch
```

Add `--contact-before` to either contact study to replay the prior picker. Disposable Worker/D1 cases verified two concurrent orders, one ferry opening, three rejected storage configurations, legacy and solo recovery, and zero browser errors. Both existing Windows kit hashes were rechecked. This fix is in the local checkout. Physical phone bezel gestures, Safari input timing and unaided human accuracy remain unverified.

## Reedbank salt lighter and cart road

Follow a Rose Steps barge to Galehaven beside a completed Reedbank salt loft. The previous clay-and-cream boat cover resembled the striped market awning, especially in the 390 px view. The trading lighter now has a sprung blue-green canvas hood, a dark lower hull, rope fenders and an open cargo well. The salt bags use the existing loading and settlement states. On land, three overlapping clay courses and the raised vent identify the loft. Wheel tracks, a reed bank and a low retaining wall lead from the river onto the same road. The salt meadow uses vertex pigments sampled across parcel boundaries. The scene uses the original lights and materials, with no extra texture download or idle animation.

The visual references were the previously reviewed HomeGrown frames at 5:08 and 8:34 (one rounded working silhouette, tools clustered near the work), and Ado’s same-bend settlement sequence (a recognizable shoreline through development). All mesh and material changes are original procedural work in `world/coast-mesh.js`. [HomeGrown footage](https://www.youtube.com/watch?v=WTUB5HXJs94&t=308s) · [Ado’s town sequence](https://x.com/adocomplete/status/2127947855524753714)

The local two-captain Worker/D1 campaign built the loft, booked Rose salt and paid the carrier on tide 18. Compare the same camera and tide at `outputs/quayside-light/{before,after}/paid-desktop.png` and `paid-phone.png`. The two `district-wide.png` files show the strategic view. The 2.3-second `after/rose-salt-arrival.webm` records the real approach, selection and unload. A cold reopen at tide 19 recovered both the sale and the builder’s accepted receipt.

| Chrome 158 on this Windows PC | Prior | Visual edition |
| --- | ---: | ---: |
| 1120 px close, draw calls / submitted triangles | 12 / 67,392 | 12 / 69,206 |
| 390 px close, draw calls / submitted triangles | 11 / 51,915 | 11 / 53,729 |
| Strategic, draw calls / submitted triangles | 69 / 131,417 | 69 / 132,923 |

Browser animation-frame intervals during the crossing had a 16.7 ms median and 90th percentile on both viewports (90–91 samples per crossing). These measure the local browser callback cadence. The campaign exercised moving hull and sack selection, the settled roof and jetty, click vs drag, chart-to-3D selection and keyboard recovery. The full late-stage rehearsal recorded 40/40 sampled hits plus two cold roof picks. Both settled views used reduced motion. One earlier moving-point tap five pixels from the phone viewport edge missed as the boat crossed; tapping the visible hood after it entered the viewport passed in both editions. Physical-phone edge gestures and unaided human recognition remain untested.

Reproduce with `node world/preview/canonical-campaign.mjs --busy-ward --quayside=before`, then `--quayside=after` in place of `--quayside=before`. Add `--film-quay --handoff-only` to record the live delivery separately. The original Windows ZIP at `outputs/windows-playtest/Crownreach-Windows-x64.zip` retains SHA-256 `2BDFB7369B80AFAD3E4E4C421D27B612B7A63F1FC185175A18CABA85E8072669`. The extracted visual kit `outputs/windows-playtest/editions/c9f3e9e7fd84/Crownreach-Windows-x64.zip` passed two-captain startup, refresh and shutdown. Its exact Worker passed the first-watch regression with two concurrent orders, three rejected binding configurations, recovered table/solo saves and zero browser errors.

## Windows playtest kit and world editions

`npm.cmd run playtest:windows` builds the unified Worker, extracts the Windows x64 ZIP outside the checkout, and runs its own double-click launcher in browser smoke mode. North and South found separate charters on the same coast. North refreshes and recovers its charter. Closing both maps shuts down the harness. A separate visible run of the extracted launcher opened the second captain with 2 and Enter; a blank Enter closed both windows and exited with status 0. The kit includes the Worker, its two SQL schemas and the required installed libraries. The synthetic issuer and identity selection live in the desktop harness. The browser opens at the ordinary game root; all game and issuer traffic runs locally. A new launch uses disposable D1 storage and 45-second tides. Node 24 and an installed Chrome or Edge are prerequisites.

`npm.cmd run test:playtest-editions` exercises the shipping fetch handler. One coast is created in the candidate; the other is created by building Git revision `0f8e4ee`, before both rule additions. Each captain captures the same approach and files the T10 order for Ochre Light. After replacing the earlier Worker and reopening D1, seats and the sealed order survive. The harness moves only due dates in disposable storage and makes ordinary concurrent player visits to resolve them.

| Matched outcome | Fresh coast | Continuing earlier coast |
| --- | --- | --- |
| Pearl offer after taking the Light | 4 stores for the title. One sale settled at T12. | Deed rejected. The captain retained the Light at T12. |
| Joiner offers a two-store high walk before the surge | Accepted. Public route opens at T21. | Order rejected. Original recovery applies. |
| Rose barge, same cargo and buyer | 5 credits at T22 | 5 credits at T26 |

The packaged first-watch regression also recovered the old match and solo save, accepted two simultaneous orders, rejected three missing or incorrect database bindings, and finished with zero browser errors. The world rules suite passed 167 tests.

Each world produced 22 distinct tide records from T5 through T26. Repeat visits left the settled world intact. The portable snapshot verifier previously rejected a legal T19 high walk. It now accepts that state only on an eligible coast with the correct crest opening. Both editions round-tripped into empty local D1 with matching snapshot hashes. Tests also reject a missing edition flag and a false opening date before any row is restored. This covers a populated four-region coast from the named revision; other historical editions and live identity or scheduler behavior were outside this test.

## Preparing Reedbank for the spring surge

A worked Reedbank announces its T21 surge at T17. On new four-region charts a captain with a free crew can review and confirm **Raise towpath · 2 stores** at Galehaven Smokehouse through T19. Accepted work uses the single Willow Cut raft and protects the public barge landing through the surge. The builder gives up that tide’s order and the later three-credit timber sale. Waiting keeps the raft available for a one-store emergency repair or sale. All captains can also choose the ridge. Existing regional saves retain their original contracts.

| Same T18 departure from Rose Steps | Reedbank on T22 | Actual paid sale |
| --- | --- | --- |
| Barge, neither captain prepares the bank | Closed boom, cargo held at Sirocco Slip | 5 credits on T26 |
| Barge, second captain raises the walk | Public gallery open above high water | 5 credits on T22 |
| Ridge cart, neither captain prepares the bank | Boom closed to barges, cart unloads overland | 5 credits on T21 |

Two independent browser profiles worked the market up to its normal second stage, then replayed the same T18 forecast. The helper reviewed and confirmed by touch at 390 px. The desktop carrier booked by keyboard. Both profiles closed and the local SQLite server restarted before settlement. Refreshing after the sale produced the same receipt. The deterministic fixture additionally checks the two-store debit below the treasury cap, old regional saves, last safe filing tide, low stores, privacy, competing crews, private return receipt and recovery through T28. Elapsed tides were advanced through the local fixture only. Weather and price make the comparison specific to this departure. Physical phones and unaided humans remain untested.

Run `node world/lost-harbour-browser.mjs --reedbank --high-walk` and repeat with `--brace` and `--ridge`. The older emergency-repair scenario is `node world/lost-harbour-browser.mjs --reedbank --towpath`. `npm run world:test` runs the rules checks. `npm run test:unified-package -- --first-watch` rebuilds and checks the exact local Worker/D1 package separately. Same-camera T22 evidence is in `outputs/reedbank/storm-preparations.png`.

## The Pearl Company’s tender at Mother-of-Pearl Light

On a new four-region coast, when a captain takes the Company’s light and cuts its link to its own Ochre Weald estate, Pearl can put four of its existing stores in escrow. Its split pennant and chest mark the offer on the tile. Pearl holds its landing crew for one tide. Only the supplied holder can file the deed, privately, with a spare crew and room for the loads. Settlement transfers the productive title and makes the purchase public. Pearl can complete one purchase per world. An unanswered tender refunds the purse and leaves the ordinary paid counterlanding available. Worlds without the charter flag retain their previous rules.

| Same T11 capture | Captain stores T12 | Light at T14 | Ochre Weald at T14 |
| --- | ---: | --- | --- |
| Sign deed, harvest | 6 | Pearl | Supplied |
| Hold title, post watch | 2 | Captain | Cut off |
| Harvest without posting a watch | 3 | Pearl wins its paid landing | Supplied |

The first two branches used two real browser profiles and disposable SQLite. Both profiles closed and returned after a server restart while the tender was outstanding. Desktop keyboard filed the deed or posted the watch. The second profile at 390 px could inspect the price, saw no deed controls or rival order, returned on T14 and used Hearth Quay to reach Alder Weald and Alder Downs by T16. Deterministic replay kept both late holdings supplied through T30 in all three branches. This measures one pressured charter and one independent entry route. Unrestricted human alliances, other starting positions and physical phones remain unmeasured.

Reproduce with `node world/lost-harbour-browser.mjs --downs --pearl --tender`, then add `--hold` for the defended branch. `npm run world:test` checks the matched rules, old charter, purse limits, outsider and stale-deed rejection, and repeat-sale guard. `npm run test:unified-package -- --first-watch` checks the packaged Worker and local D1 separately. The scenario uses real controls and settlement on an accelerated local test clock; a camera instrument frames the same location. Captures in `outputs/pearl-pilots/` are `funded-tender.png`, `tender-sale.png` and `tender-watch.png`.

## Returning to a sealed order

Run `npm run test:unified-package -- --first-watch` from this checkout. This builds the public and unified Worker artifacts and exercises the unified root using a disposable D1 and two synthetic sign-ins.

At tide 15 a fresh merchant could already inspect a landing, salt, pitch or loom work. The 390 px baseline after filing timber and reopening showed the home harbour with Bearings and the logbook, but nothing on the map identified the outstanding order. The new wax-sealed slip shows the due tide and place when browsing the idle map. One tap or Enter returns to the site for inspection. Orders without a known map target open their own logbook entry.

The touch captain scouted Alder Downs, explicitly filed the landing, reloaded, inspected the sealed order and deliberately withdrew it. The second captain could not see that slip. Both then filed timber at Alder ferry. Reopening and inspecting both slips preserved the two orders and the world revision. Following restart the ferry opened once. Desktop used keyboard at 1160 × 720 and touch ran at 390 × 844, both with reduced motion. These are automated browser observations. Unaided first-time players and physical phones remain untested.

Local evidence in `outputs/unified-package/`: `filed-watch-before.png` (527fd32), `filed-watch-after.png` and `first-order-return.png` (matched crops). Original seal artwork is inline in `world/chart.html`; paper, typography and focus styling are in `world/deck.css`.

## Alder Weald granary or packet mill

One crew can specialize an owned, supplied parish granary on an existing packet road. The three-store refit spends a tide order, retains the grain on hand and exchanges all flood-crop coverage for milling. One existing barrel can fill an **empty** relief rack on a tide between its ordinary loading tides, while an open commission can use that depot. The linked crew still pays one store per routine refill. Any eligible carrier can book the flour. No service seal or packet bounty goes to the miller for making it. The crown granary remains a crop reserve. Moving the crew forfeits its grain; refitting vacant walls starts a new ordinary granary.

| Tide 7 at Alder Weald (tile 35) | Keeper stores | Private barrels | Public Tern rack |
| --- | ---: | ---: | ---: |
| Hold the land, leave it unbuilt | 12 | 0 | 0 |
| Keep the parish granary | 9 | 1 | 0 |
| Fit the packet mill | 6 | 0 | 1 |

On the same founding, weather and orders, a late landless captain could select Tern only in the mill branch. That captain loaded at T8 and delivered to Mother-of-Pearl Light at T10 for three stores and two standing. Other origins remained open on all three branches. In a separate matched T8 surge the granary preserved a neighbouring crown's Tern harvest and earned one service seal. The mill kept its barrel on that loading tide and earned no seal. Two mills cannot fill the same empty rack twice; a closed book, full rack or cut supply preserves the barrel.

Run `node --test world/storehouses.test.mjs` and `node world/catalog/browser.mjs --mill`. The browser rehearsal founds real charters on disposable canonical coasts with a pinned register. A 390 px touch opens the private footprint survey. Confirming files the refit. Closing both pages and restarting SQLite before T7 produces the same public sails for each captain and reveals barrel counts only to the keeper. The keyboard ledger can file and withdraw the refit with WebGL lost. `npm.cmd run world:preview:test` also exercises a cold local Worker/D1, simultaneous reads of the due refit and a late carrier's ordinary payout. Old regional snapshots and pinned one-stage granary editions keep their original works and orders.

Matched 1040 × 720 Tide 7 captures are `outputs/parish-packet-mill/t7-parish-granary.png` and `outputs/parish-packet-mill/t7-packet-mill.png`. The private 390 × 844 survey is `outputs/parish-packet-mill/phone-survey.png`. Original procedural art lives in `world/coast-mesh.js` (mill cap, framed canvas sweeps and survey stakes), `world/item-marks.js` (packet-mill mark) and `world/house-view.js` (ledger silhouette). Sails are static settled geometry with no new animation loop. These fixtures establish a reason to choose either use. Long-campaign frequency, play by independent humans and physical-phone ergonomics remain unmeasured.


## The pitch yard and the returning carrier

Cairnwick's anchored loading ticket uses the same pitch mark on the stock, review, carrier and paid slip. Each passage shows a destination, arrival tide and fee. Choosing a passage reveals the works it supplies. A separate seal files the order. Arriving back after an offline Fennec delivery opens the settled slip beside the counterweight. Inspecting the salt rack acknowledges the report and opens ordinary trade. A later visit can still unfold the private receipt.

| Cairnwick at tide 4 | Before, 97d4c6b | Revised |
| --- | --- | --- |
| 1120 × 768 desktop | 248 × 334 px, 9.6% | 248 × 258 px, 7.4% |
| 390 × 844 portrait | 224 × 350 px, 23.8% | 224 × 258 px, 17.5% |

These are the visible ticket rectangle's intersection with the map canvas, divided by canvas area. Both pictures use local Chrome, reduced motion, the same founder, yard, selected packet and tide. The numbers exclude the persistent mast and navigation. The three passage targets and review target are at least 44 × 44 CSS px. Evidence in `outputs/pitch-market/` includes `before-390.png`, `after-390.png`, the matching 1120 px pair and `returned.png`. Art reuses the original goods in `world/item-marks.js`, the fee mark in `world/regional-instrument.js` and the route silhouettes in `world/winter-instrument.js`.

Run `node world/pan-lift-browser.mjs --compare` and `node world/pan-lift-browser.mjs --loft`. The four-leg packet landed one keg for 2 credits at T9. After both profiles closed and the SQLite host restarted, the carrier reopened directly at Fennec on T10 with the receipt, the lift's T10 production and 2 lots on the rack. The later captain could read the public stock and sell one lot for 4 credits at T11. Only the carrier could read the pitch payment, including in the keyboard ledger after WebGL loss. The matched cutter paid 1 credit at T8. At the T15/T16 boundary the sled ETA changed from T18 to T24 and the cutter ETA from T19 to T20. Pressing confirm on the stale terms sent zero order requests. Escape from a current review returned focus to its button without filing. The catalog browser's `--marks` and `--routes` runs cover an activated rename, an in-flight reload, and the other regional desks. Physical phones, assistive speech output and hosted browsers remain separate checks.

## White Reach pitch at Fennec Pans

The original White Reach crossing offered two ways to sell to Marsh Net Loft. The new Ochre packet takes a real keg from Cairnwick or Amber Strand by sled to Warden Steps, by cutter past Bell Skerry to Sirocco Slip and by pack train to Fennec. It ties up the same captain and keg for four travel legs. The salt buyer escrows two trade credits at loading and must retain two in its till. The net loft keeps its own berths, catch shares and net-making cycle. A sealed order remains private. Once the packet loads, the one public desert contract shows as booked.

The pitch lines the lift’s brine bucket. The counterweighted timber frame remains on the selected salt pan. A raised bucket means one lining is ready; it supplies one additional lot on a clear tide with an empty rack between ordinary harvests. A full rack or dust preserves the lining. Another delivery can be paid only after the lining works and the till can fund it again. Either pan still harvests normally. Any captain can buy Fennec salt at the ordinary price. Earlier winter saves keep their old course set and receipts, and a world edition that binds Fennec to a different good cannot take this salt-producing contract.

| Same founding and tides, same northern keg | Fennec packet | Marsh lee cutter |
| --- | --- | --- |
| Arrival and payment | T9, 2 credits | T8, 1 credit |
| Public Fennec rack after the late cart loads and T10 settles | 2 salt lots | 1 salt lot |
| Later two-captain tender on T11, matched rules trial | Both loads accepted | One accepted |
| Buyer pressure | A carrier was still waiting at T14; both had sold by T24 | The original rack and buyer still worked |

Run `node --test world/winter.test.mjs`, `node world/pan-lift-browser.mjs` and `node world/pan-lift-browser.mjs --loft`. The two-profile local Chrome rehearsal starts on the playable chart at T4, books via the normal confirmation, closes both host and profile mid-route, returns the same carrier, and brings a later 390 px merchant into the shared salt market. The late captain earned four credits at T11 in both browser branches. A second cold reopen preserved the public upgrade and private paid slip; the late captain could inspect the supplier from the no-WebGL keyboard ledger without seeing the carrier’s receipt or filing an order. Rules checks also cover simultaneous competing northern crews, the finite buyer, full racks, dusty nights, earlier saves and a pinned custom Fennec contract. Physical-device play and long-campaign adoption of this outlet remain unmeasured.

Matched T9 views from the same Fennec camera are `outputs/fennec-lift/01-unlined.png` (keg went to Marsh) and `outputs/fennec-lift/02-lined.png` (keg went to Fennec). Original lift geometry is in `world/coast-mesh.js`; the pack-train keg reuses the original northern craft in `world/winter-mesh.js`. The route and new pictogram are in `world/winter-catalog.js` and `world/winter-instrument.js`.

## Millpool under a long blockade

Run `node world/millpool-campaign.mjs` (or add `--json` for each episode). Six reproducible seeds choose the entry tide and a 15–26 tide head start on the same authored map. Each pair gives the challenger another 72 tides. Five strategy matchups, both filing orders, and four construction rules (neither crew, founder, challenger, both) yield 240 episodes. A separate 12 episodes replace a river-only challenger with a mixed land-and-freight captain against the same bank-holder. Policies use their own chart, including the public cable when it runs. No player gets a second order or extra stores.

| Measurement | Pilot seeds 41, 77, 123 | Held-out seeds 227, 391, 607 |
| --- | --- | --- |
| Founder's mill tides with immediate construction vs no build, better / tied / worse | 2 / 16 / 12 | 2 / 16 / 12 |
| Range of change in mill tides for the founder | −41 to +1 | −53 to +1 |
| Surge tides with an affordable frontier landing for the challenger, built / no build | 200 / 230 of 360 | 232 / 224 of 360 |
| Surge tides with an affordable high-road landing, built / no build | 152 / 154 of 360 | 178 / 150 of 360 |

A bank-first incumbent held both ramps and the mill for all 72 contested tides against a river-only rival on each held-out seed, in both filing orders. That rival kept roughly 3.2 supplied holdings on average and earned no mill grain. Against the same incumbent policy, a later captain who cut supply, watched their own vulnerable links and traded when idle held the mill for 30–56 tides with the ferry built, completed 18 salt sales per game and netted four freight credits after loading costs. All tested rivals got a supplied holding on their first settlement. A high-road landing was affordable on fewer than half the held-out surge tides with construction; an open road does not guarantee a legal or affordable move. The trials use one authored map and scripted captains. They establish counterplay, not how readily a human will discover it. Rules, costs and saves retain their previous behavior.

At T9 in the earlier browser checkpoint the punt was moored, but its only action inspected the opposite bank. It gave no price for the alternative. The two striped dock arms now lower across the ramps for the forecast closure. The landing reading names an isolated bank when the captain holds both, and offers a survey of the furthest reachable, affordable high-road landing. Surveying stages the normal crew and fee without filing. In two reopened Chrome profiles the late captain saw **Willow Causeway cut off** and **Survey Dry Sledway · 4 stores**, then selected the tile and separately filed the four-store landing. The survey and booking also worked by keyboard in the logbook after WebGL loss. The reduced-motion scene sets the arms to the settled pose without a loop. Original geometry is in `world/coast-mesh.js`.

Reproduce with `npm.cmd run world:frontier:check -- --millpool --roadbook` and repeat with `--ledger-detour` for the fallback booking or `--unbuilt` for the control. The matched phone views are `outputs/millpool/03-surge-phone.png` (prior checkpoint) and `outputs/millpool-roadbook/surge-diversion.png` (priced detour). Phone input was emulated at 390 × 844 in Chrome.

## Millpool rope ferry on the local Rillwater chart

Willow Causeway and Bracken Stair face each other across one water hex. The original three-step river route and five-step high road converge at Rillwater Mill. On a **new** Rillwater charter a captain can instead spend three stores and one order from either supplied bank to rig a public rope ferry. The crew must still hold a supplied bank at settlement. The crossing opens for the next calm tide. It supports normal paid landings and supply between a captain’s own holdings. Neither boarding nor supply crosses during a Reed Country surge. The crew earns no toll or exclusive passage. The canonical coast and earlier frontiers lack this charter provision.

| Local Chrome, same two captains and tides | Ferry built | Left unbuilt |
| --- | --- | --- |
| T7 founder’s stores | 9 | 12 |
| T8 late captain at Bracken Stair | Willow via ferry, 3 fee + 3 crew | Willow unreachable; Dry Sledway open |
| T9 holdings | Late captain took Willow; founder retained mill | Founder retained Willow and mill; late captain took Dry Sledway |
| T9 late treasury / supplied holdings for the upcoming tide | 5 / 3 | 8 / 4 |

With the ferry built, the late captain took Dry Sledway by road during the T10 surge. The next calm forecast restored supply to Willow. In a separate equal-tide rules branch, the founder used the newly built cable first and secured Bracken Stair instead of the mill. If both banks send crews, only one pays; losing the worksite cancels construction. The public register records the completed rig. A rival’s view stays identical while the crew order is sealed.

Run `node --test world/frontier.test.mjs`, `npm.cmd run world:frontier:check -- --millpool --film`, then `npm.cmd run world:frontier:check -- --millpool --unbuilt`. Both browser paths use ordinary orders and a cold SQLite reopen with the late captain’s paid landing still pending. Desktop used keyboard, the 390 × 844 captain used touch and reduced motion, and after WebGL loss the logbook could inspect the opposite bank without filing an order. The legacy fixture carries an earlier paid order through serialization. The fixed-camera views preserve the mill wheel, original road, ship and shore while the cable, timber gantries and loaded punt arrive. Original geometry and poses live in `world/coast-mesh.js` and `world/coast-camera.js`.

Captures are `outputs/millpool/01-before.png`, `02-running.png`, `03-surge-phone.png` and `rigging-the-pool.webm` in the same folder. The scripted tide and phone emulation cover the route and presentation. Human strategy, physical touch and whole-campaign ferry balance remain unmeasured. The frontier is a loopback option; the private Worker/D1 and signed-out release rehearsals exercise the canonical charts.

## Keyboard and retained touch across tide changes

Reproduce locally with `npm.cmd run build:sites`, then `node tests/coast-access.mjs --capture`. Add `--rotate` to reverse the 390 × 844 and 844 × 390 viewports. The rehearsal opens **Four-region solo practice** from the signed-out landing page, uses Tab, Shift+Tab and Enter for the ordinary journey, and sends real Chromium touch sequences for the retained-finger cases. It advances the browser clock against disposable IndexedDB. The game supplies the quotes, orders and outcomes.

On `28feeb5`, losing WebGL between touch-down and lift on the Rose confirmation filed a barge order. The map received the release even after it was hidden, then a compatibility click moved ledger focus from the recovery notice to the packet desk. At Amber Dye Gardens, holding **Withdraw construction** across a funded floor settlement submitted the newly available roof on lift. Opening the logbook on a cold return moved the viewport while keyboard focus stayed on the map; Tab went to **Centre on home harbour**.

The revised touch handler checks the target under the finger, action label, tide, and whether the original map was lost. A cancelled release cannot click through to the ledger. The priced trade still requires a fresh booking. The work summary announces only changed text and keeps keyboard focus at the finished parcel when the action disappears. Opening the logbook focuses the title of the return dispatch when one is available; the next Tab reaches **Mark read**. With no dispatch it focuses the logbook heading, with a keyboard route back to the chart.

Local Chrome and Edge both passed the changed salt quote, WebGL loss during confirmation, floor and roof settlement, graphics loss on a landing, and cold return after gaining Alder Weald. In the retained-touch cases no booking, upgrade, or landing order was filed. The explicitly booked salt earned five credits on the first sale and four on the second. The final loft had seven public racks. The legal landing filed separately and appeared in the returning captain’s dispatch with no pending order. The fallback ledger also rejected the release over a salt quote that changed while held. The audit observed zero network mutations and no uncaught page errors.

The actual local captures are `outputs/coast-access/settled-loft-portrait.png` and `outputs/coast-access/capture-logbook-landscape.png`. Both installed browsers use Chromium. Firefox and the Playwright WebKit runtime were unavailable. Physical touch, Safari and spoken screen-reader output still need direct testing.

## Salt counter, booking and paid arrival

On `676c0ba`, a fresh captain saw three station buttons, two routes, a bid, weather, two descriptions and a load button together. The two-unit fee appeared twice without its source. The revised stall shows stock and current bid with distinct pictograms. Choosing a route prepares a quote with both arrivals still visible. Back returns keyboard focus to that route. Only the seal files an order. The charge uses the actual credit-first funding rule, and the buyer's bid may move before sale.

The packaged local Worker was opened through **Four-region solo practice** in fresh Chromium profiles. At T4 Red Notch dust delayed the ridge three tides (arrival T10). The well and barge course arrived T8. The first quote cost two stores on loading and the sale earned five credits. A new quote after cold reopen drew its two units entirely from earned credit. Discarding it kept the balance. An explicit refresh and, separately, an attempted confirmation just after cutoff both replaced a T4 Rose quote (one load) with T5 terms (two loads). Neither filed the stale order. Confirming the new route settled at T9. The ledger-only run disabled WebGL. The solo tests observed zero HTTP mutations.

The independent landmark run paid five credits on the T8 barge and four on the dust-delayed T10 ridge. At T8 the quoted ridge became the faster route, T11 against T12. Those comparisons use actual courses and settlements.

Two synthetic accounts also competed for the last Fennec load on the private local Worker/D1. Filing a rival tender left the other chart unchanged. After the tide the open quote showed zero stock and disabled booking. The losing captain could book at Rose instead. With both profiles closed, overlapping callbacks advanced four tides once. The Fennec and Rose sales returned to their respective owners at T8 and T9 for five credits apiece.

| Matched T4 barge quote | Before | After |
| --- | ---: | ---: |
| Desktop, 1000 × 660 | 248 × 287 px | 240 × 180 px |
| Portrait, 390 × 844 | 224 × 287 px | 240 × 180 px |
| Landscape, 740 × 360 | 310 × 219 px | 310 × 170 px |

Both routes, the discard control and the booking seal measured at least 44 × 44 px. The landscape review caught a simulated hover that washed out the seal. The final touch target retained an opaque dark background. The touch regression also checked that a near miss and a pinch cannot file a booking, and that resuming a hidden tab settles only once. Browser emulation, keyboard, and the accessible logbook were exercised. Physical phones, screen-reader speech, human discovery times and hosted scheduling remain separate checks.

```powershell
npm.cmd run build:sites
node tests/first-voyage.mjs --counter --film
node tests/first-voyage.mjs --counter --phone --requote
node tests/first-voyage.mjs --counter --phone --missed-cutoff
node tests/first-voyage.mjs --counter --phone --landscape
node tests/first-voyage.mjs --counter --ledger
node world/preview/canonical-campaign.mjs --salt-counter
```

Evidence is in `outputs/salt-counter/`. The separate Reedbank browser regression still picked the completed salt loft and its riverside stall at normal scale. It did not measure picking a moving unit in a crowded city. The six PNG files match the before/after desktop, phone and landscape views. `rose-stall-to-paid-quay.webm` records the actual packaged game from course selection to settlement, with the local fixture clock advancing tides.


## Reedbank grows onto Amber Dye Gardens

All three local Worker/D1 runs ended at tide 14 with the same 1120 × 760 camera, regional weather and two synthetic accounts. A 390 × 844 merchant filed the civic orders at the selected estate. A second merchant joined at T9. The first two columns record choices and public results, and the last records actual personal balances.

| Matched T14 world | Public result | Trade credit, first / late captain |
| --- | --- | --- |
| Idle, no paid arrivals or building | River landing, four racks. Amber remains farmland. | 0 / 0 |
| One paid arrival and one build order | Cart lane from Galehaven into Amber, open staddle floor, five racks. | 4 / 0 |
| Two paid arrivals, build and upgrade | Cooperage and quay market, roofed upland loft, seven racks. The second paid arrival independently opens the original fifth quay rack. | 2 / 5 |

Both accounts closed before the last tide. A fresh Worker settled the due tick once under concurrent callbacks, and both fresh profiles agreed on the new public works. The late captain sold an actual Fennec consignment while the first captain funded construction. Amber Dye Gardens stayed unclaimed in all three runs. Saving and restoring the completed district into a separate disposable D1 retained its level. The phone checked a 44 px or taller construction control. The desktop clicked the actual roof and the original riverside stall, which selected the estate and smokehouse respectively. With WebGL deliberately lost, the market ledger still reported seven public racks. Reduced-motion idle draws stayed flat over the 350 ms sample.

The first site layout overlapped the territorial granary. The revised north-edge layout leaves the existing field and granary site in place. Bounding boxes of the original meshes measured positive fore–aft clearance from the finished loft: 0.179 world units to the granary, 0.194 to the ownership marker, 0.300 to the shore company at its normal resting pose. Tile radius is one world unit. The completed structure adds 351 static triangles beyond the lane and cart. A one-unit salt stock produced cargo geometry inside the floor bounds. This checks settled poses and actual roof picking. Crowded moving units, human interpretation at full-world zoom, and fat-finger use on a physical phone remain playtest questions. This pass did not require a larger map scale.

The rules suite checks the race for the same construction stage, no duplicate charge or automatic roof, illegal site and skipped-stage rejection, storm disruption with persistent buildings, and settlement against a full six-rack yard. The seventh rack took the next load for one credit under the existing bid. The shared need creates space; the buyer's purse and each carrier's own account can still stop a sale.

```powershell
node world/preview/canonical-campaign.mjs --ward=0 --capture
node world/preview/canonical-campaign.mjs --ward=1 --capture
node world/preview/canonical-campaign.mjs --ward=2 --capture
npm.cmd run world:test
npm.cmd run world:preview:test
npm.cmd run build:sites
```

Fixed-camera proofs are `outputs/reedbank-ward/01-working-quay.png`, `02-amber-floor.png`, and `03-salt-loft.png`. The wider `04-regional-approach.png` shows the lane and two rooflines between Torchmouth and Galehaven. `05-world-chart.png` shows the Pearl Narrows region marker. All images depict local play.


## Returning to the smokehouse

A signed-in local fixture captain booked Rose Steps → Galehaven by well and barge at T12. Before the change, a fresh profile returning from T15 at T16 had no object selected, even though the sale had earned five credits. A profile returning from T12 at T17 opened the receiving market but showed neither of its two newly available relief jobs. The new receipt at the smokehouse gives the amount actually credited, the settlement tide and up to two commissioned berths this captain can still file for. The earliest deadline appears first. Inspecting a berth opens its existing manifest. Inspecting the market or closing the receipt files the return report as read. An unresolved territorial loss keeps its existing priority.

Run each command in the project directory with local Chrome or Edge available.

```powershell
node world/preview/canonical-campaign.mjs --return-post --one-tide
node world/preview/canonical-campaign.mjs --return-post --open-chart
node world/preview/canonical-campaign.mjs --return-post --capture
```

The two-profile Worker/D1 rehearsal uses synthetic accounts, disposable storage, a fresh browser and a cold Worker after each absence. A quiet T4→5 produced no report. The single-tide sale brought the carrier back to Galehaven. The open-chart variant uses the ordinary logbook refresh at T16. The default relief logbook now keeps an unread dispatch and its Mark read action visible, including the five-credit settlement. At T17 Pearl Light was open until T24 and Reed Yards until T25, both shown to the carrier. A T20 refresh removed the booked Pearl Light job. The carrier inspected the remaining Reed Yards manifest without filing an order. The other captain's chart was unchanged by inspection. Closing with Enter and following a berth by touch each survived another cold sign-in without repeating the report or changing the five-credit balance. Overlapping local callbacks settled each due tide once. Engine coverage includes the exact filing cutoff, a barred approach, a pre-checkpoint commission and privacy when another captain files.

Regression runs passed 130 world tests, eight private-preview Worker/D1 tests and the canonical repair and career browser campaigns. The Sites bundle was built locally.

The 390 × 844 reduced-motion capture is `outputs/return-post/galehaven-return.png`. These are scripted local browser entries with emulated touch. Physical phones, human comprehension, live Google sessions and hosted scheduling remain separate checks.


## Strategic four-region freight chart

`npm.cmd run world:play:wide` plays a local merchant from founding through closing its browser context and reopening its saved local session with cargo in motion. The second profile is a new landless charter on a 390 × 844 touch viewport with reduced motion. On revision `539d04e`, the matched T6 view had 11 regional or relief pins on desktop with no selected destination, and 13 pins behind a harbour card on the phone. The revised phone overview has four regional entry points. A tracked shipment has a current-position crate, a direction arrow, a destination and a warning only when applicable. Waiting private orders never create a trace. The route geometry cache refreshes on a new personal shipment snapshot, and screen placement refreshes when the camera or shipment changes.

The wide-chart test books a ridge caravan on T5, reopens the captain’s chart after loading, and checks two tides of dust at Red Notch. The caravan sold for four credits at Galehaven on its predicted T10. With a full treasury, its captain used one of those credits to retain a factor through the logbook. The other charter tapped White Reach, booked the ice runners and saw a five-tide breakup hold at Blue Gate. Its own keg earned two credits on the predicted T15 at Marsh Net Loft. It follows both the warning and the receiver with the keyboard. On the phone the two targets have separate hit areas of at least 44 px height and leave the crate visible. In the stationary reduced-motion sample the WebGL frame count stays flat for 450 ms. Context loss exposes the same destination in the logbook. Coastal relief, northern pitch and jungle rope forecasts are also exercised against actual engine settlements in the world suite.

Matched captures are `outputs/strategic-freight/before-desktop.png` and `after-desktop.png` for the returning captain, and `before-phone.png` and `after-phone.png` for the new charter. `freight-phone.png` shows the returning captain’s tracked shipment at the same phone width. These are local Chrome captures and scripted choices. Physical-phone usability and hosted behavior require separate verification.

## Salt bid or public ferry repair

Run `npm.cmd run world:play:crest -- --film` from the repo root with Node 24. It drives two independent Chrome profiles through the normal four-region entry on one disposable SQLite world, using eight-second wall-clock tides. Crownleaf Cordage commissions one coil and dispatches it over the outer reed ferries. The open rack receives it and pays the ordinary two credits. From the same T14 forecast, this captain sees a two-credit salt loading cost while the other sees two stores. Selecting either quote opens the ordinary order desk.

The second captain uses the 390 px reduced-motion view, loses WebGL, and books the barge through the same comparison in the logbook. The five-credit bid clears at five on T18. The keyboard captain commits three stores and one staged coil. The forecast changes from unassisted T20 to T16, a public reopening event occurs on T16, and the repair earns zero credits. Each sealed order leaves the other charter’s account and freight view unchanged before the cutoff. The rerunnable clip follows the repair captain’s actual viewport in `outputs/alder-crest/salt-or-hawser.webm`; the phone comparison is `outputs/alder-crest/ferry-choice-phone.png`. Automated choices establish functionality. Player preference still needs a human playtest.

## Four-region competitive campaign

Six 56-tide rotations and a separate ferry-service comparison ran against the local SQLite game. Each cold restart preserved filed orders and the due time. A continuous replay matched every recorded tide of the first campaign. Two independent Chrome profiles verified a current berth holder could choose **Carry rose salt** from the map, file and withdraw the order by keyboard, and continue contesting Marsh Fell. The same run exercised 390 px touch, reduced motion and NPC recapture. The world suite passed 93 tests, the local Worker/D1 preview passed five, and the preview bundle built. See the [campaign evidence and commands](world/COMPETITION.md).

## Reading the next boarding at Heron Sill

On `a8f66b9`, the gravel, gauge and mooring piles looked identical on tides 12 and 13 even though the eligible direct route changed. The quay now has fixed steps and a lashed floating landing. Water covers the steps and raises the landing on its piles. A separate rack shows a porter’s yoke or a broad carved paddle for **next tide’s boarding**. The location ticket and the no-WebGL ledger name that boarding tide and route. Both the rack and the ticket read the public river forecast independently of any captain’s filing.

Run `npm.cmd run world:preview:campaign -- --heron-landing --capture` for the local Worker/D1 rehearsal. Two independent synthetic captains commissioned their own coils. At T12 one hired the carrier for one additional store and received two credits at T14. At T13 the gravel was still dry. The other coil would expire before the next foot crossing, while the paddle already signalled a free T14 canoe. That captain earned two credits at T15. At T16 water still covered the steps but the yoke was out for T17. At T17 the steps resurfaced. The outer ferries remained the slower all-water option.

Both checked filings stayed private. With both profiles and the gateway closed, a fresh local Worker recovered the T14 crossing from disposable D1. Two simultaneous callbacks settled one tide between them. Replaying the callback left the saved state and journal unchanged. The two delivered coils occupied two rack places. This pass changes no order costs, capacity, weather cadence, or saved fields.

The same-camera desktop shots are `outputs/heron-landing/sill-T13.png`, `sill-T14.png`, `sill-T16.png` and `sill-T17.png` in that directory. `outputs/heron-landing/phone-T13.png` shows the expiring coil’s canoe choice. Desktop keyboard and 390 × 844 touch emulation completed the orders. Reduced-motion Chrome drew zero extra chart frames over a quiet 500 ms interval. With WebGL deliberately lost, the ledger still reported the T18 footpath. The private account header now wraps at phone width after Sign out had extended a 390 px page to 404 px. A physical phone and live service remain untested.

The independent real-time Node/SQLite run (`npm.cmd run world:play:sill`) confirmed both fares and used one delivered coil to reopen Alder on T17 instead of T20. Local desktop Chrome at 1240 × 760 drew 60 fps in the 1.1-second transition sample, with 44 ms from keyboard filing to acknowledgment. All 134 world tests and eight private Worker tests passed, including historical saves. Both the solo Sites bundle and private Worker built locally.

Original procedural art is in `world/jungle-mesh.js` and uses the existing geometry and painted materials from `world/coast-mesh.js`. The pontoon and dispatch rack each add one mesh. Both gear outlines share a buffer and draw only the posted outline. The pontoon moves with the existing flood transition.

## Heron Sill portage and flood canoe

`npm.cmd run world:play:sill -- --film` starts the normal four-region server with a fresh SQLite save and eight-second tides. Two independent captains commission hand-laid coils at Crownleaf. The route ticket and the exposed or flooded bank use the same boarding forecast. Low water on tide 13 still permits booking the tide-14 flood canoe. The expiring coil cannot wait for the next dry boarding on 17.

The race for one remaining rack space charges only the successful carrier and leaves the other charter's coil at the loom. The deterministic split from tide 12 sends the same coil by portage or by the outer ferries. The portage delivers on 14 and the free ferries on 15. That one tide lets a second captain supply both timber positions in time to reopen Alder on 16 instead of 17. Waiting for floodwater avoids the portage's additional store. Existing chute and outer-ferry orders keep their original cost, arrival and payout. Existing saves need no record rewrite.


In the live local run the keyboard captain carried the coil across the bar on tide 13 and received two credits at Alder on 14. The independent touch captain booked the rising water, boarded on 14, and received two credits on 15. Both coils occupied the rack. After refresh, one coil powered the twin timber lift and reopened the ferry on 17. The posted natural reopening had been 20. Later reads preserved both balances. The 390 × 844 reduced-motion chart drew zero new frames in a quiet 300 ms sample and agreed with the engraved ledger after forced WebGL loss. On the 1240 × 760 desktop, the 1.1-second flood and voyage sample measured 59 fps. Keyboard filing through acknowledgment took 37 ms. Physical phones, screen readers and hosted performance were untested.

The local suites passed 93 world tests and 5 Worker tests. The existing four-region browser regression recovered two old orders, settled the chute and outer ferries on their original schedules, and consumed the hawser once. The private Worker build also succeeded. Independent playback decoded `outputs/heron-portage/gravel-to-flood.webm` at 1000 × 613 for 11.267 seconds. The recording shows the actual carry, handoff, rise and canoe selection. `outputs/heron-portage/boarding-window-phone.png` is the second captain's boarding decision.

## Blue Gate breakup on the four-region chart

`npm.cmd run world:play:ice -- --film` starts the normal `world:play` server with a disposable SQLite world and 12-second tides. Two independent merchant charters enter from the harbour. Chrome's 390 × 844 touch profile uses reduced motion. The 1240 × 760 profile uses the keyboard. No clock or order is injected.

| Tide | Loading at Cairnwick for Marsh Net Loft | Observed outcome |
|---|---|---|
| 4 | A sled can load before the ice refreezes. | The phone captain crossed at 6, landed a keg at 7 and received two credits. |
| 6 | Sled due 9, cutter due 10. | The boom and intact tracks marked a viable sled departure. |
| 7 | Sled due 15, cutter due 11. | The ice still held, but a new sled would reach it too late. The warning pennants and printed forecast changed together. |
| 9 | Sled due 15, cutter due 13. | The boom lowered and the tracked floes separated. The second captain booked the lee passage, loaded at 10, passed Warden Steps at 11 and Bell Skerry at 12, and delivered for one credit at 13. |

The engine comparison repeats both choices for five departure tides and checks the exact number of waits and the actual delivery fee. The browser run checks the private receipt after refresh and the following tide, plus the other captain's independent balance. Forced WebGL loss exposes the same two forecasts on the engraved chart. A negative animation fraction on the first frame of a regional voyage caused an exception during the initial replay. Regional unit animation now clamps its time and follows the actual leg distance.


Chrome 158 on this Windows PC drew 31 frames/s on firm ice and 30 frames/s during breakup over separate 1.1-second samples. Selecting the cutter with Enter and observing its route text took 5 ms in that run. The stationary reduced-motion chart drew zero frames in 350 ms. Both charts agreed after WebGL loss. The keyboard retained the selected course on a round trip from Amber Strand, and the 390 px view included the bell, pier and gate without horizontal scrolling. These are short local samples. Hardware phones, screen readers and hosted performance were untested.

The capture is `outputs/blue-gate/breakup-and-cutter.webm`. Independent playback decoded 4.267 seconds at 1000 × 613. The footage shows the tide turning, the boom lowering, the tracks separating, and the alternate route lighting up before the captain files. `outputs/blue-gate/last-ice-phone.png` shows the last safe ice and the earlier sled's receipt. The playable world and isolated Worker suites passed 90 and 5 checks respectively, including existing-save migration and persistence after restart. The older three-region browser flow also preserved two charters and pending orders, paid while both browsers were closed, and consumed a tarred net with Galehaven salt for an extra catch.

## Reading the Marsh Fell pier

At tide 14 the previous 390 px view put roughly 224 × 229 px of paper under the rig. The matched working control measures 178 × 106 px with terms folded, about 63% less area. A hoop hangs over a vacant pier. A working crew, tethered tender and swallowtail mark a holder. Crossed blades carry the two public liveries when one captain controls the pier and another still holds the hill. Rival applications, stamps and odds do not enter the model. The information button gives both holders in words and preserves the ordinary crew confirmation.

The comparison used ThinMatrix’s official HomeGrown garden still, where the compact cabbage callout leaves the crop rows visible, and Robert’s previously verified devlog frame at 8:34. Video playback could not be fetched again in this pass. A first Crownreach pass clipped the hauling jib and part of the dinghy. The final phone camera covers the working waterfront. A 620 ms hoist follows a confirmed control change and a 760 ms creel lift follows an actual increase in extra catch. Reduced motion presents settled poses. [Creator’s still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1894560/570cc596f81262cc7aaed5775a9a57e1fe53c8eb/ss_570cc596f81262cc7aaed5775a9a57e1fe53c8eb.600x338.jpg) · [Devlog, 8:34](https://youtu.be/WTUB5HXJs94?t=514).

Two fresh Chrome charters used the normal wall-clock game. Glasswake filed by keyboard, saw access granted without pressing Refresh on T10 and took Marsh Fell on T11. Willow Hands tapped the T14 berth controls on a 390 px reduced-motion viewport and inspected both holders before landing on T15. The outgoing captain saw the cut supply announced and still read the same terms in the ledger after actual WebGL context loss. Heather League earned the next berth and took the hill T19. A separate reduced-motion keyboard run acquired land on the first tide, kept the loft selected at strategic zoom, recorded zero additional draws in a settled 300 ms interval, and reopened in a WebGL-disabled browser. The persistent rules passed 89 checks, local preview D1 passed five, and the preview bundle built. Physical phone handling and screen-reader announcements were not independently observed.

Use `npm.cmd run world:play:browser -- --capture` for the real two-captain campaign and `npm.cmd run world:play:browser -- --crown` for the keyboard opening and fallback. The saved before image is `outputs/working-berth/willow-berth.png`. The new phone view and sequence are in `outputs/marsh-daymarks/`. The sequence joins cropped screenshots from the same phone camera during ordinary play on tides 9, 10 and 14.

## Returning to a scheduled delivery after a cold restore

The Chrome rehearsal starts at the signed-out private preview landing page. Anonymous state returns 401. A new Cairn fixture identity signs in, founds Tideglass Mercantile, selects the desert salt lead and files the Well & barge order on the 3D map. The application uses the existing server session verifier. Consent and account selection come from the local signed issuer. The second synthetic identity has the same fixture email and receives neither the charter nor its private trader ledger.

The browser and HTTP gateway close. A tide-four D1 archive restores to an empty database with exactly the same charter, pending order, owner bindings, deadline, production provenance and journal. The source contained an active session. The restored destination contains none. With the gateway down, a separate local timer runs T5 and dispatches the cargo. Two missed deadlines and the next due tide arrive together. Concurrent callbacks at the T8 cutoff settle three tides and zero tides respectively. There is one lot in the smokehouse, one sale for five credits and exactly eight journal entries. A second archive taken after payment restores into another empty database. Replaying both original cutoffs advances zero tides and leaves the full archive byte-for-byte identical. A fresh browser sign-in with the original subject opens the waiting settlement receipt at Galehaven.

Checksum damage, a different world owner, a missing tide, a binding to an NPC seat, an unsupported rules revision and an occupied destination all failed safely. A deliberate SQL abort on the fourth journal insert demonstrated transactional rollback with zero partial world, tide or charter rows. A future-dated invocation and a missing world were also rejected.

Replay with `npm.cmd run world:preview:rehearse -- --capture`. The single 1120 × 740 Chrome proof is `outputs/cold-homecoming/galehaven-receipt.png`. The local run uses a real elapsed timer and a shortened, saved tide interval. It provides local D1 evidence only. A private HTTPS Google callback with authorized accounts, a separately authorized hosted clock, and a trusted production-scale restore/rollback drill remain launch gates.

## Four-region working berth

A fresh free merchant in the previous full atlas saw three regional names and a Landings button. The map offered a legal landing but gave no bearing to the smokehouse buyer. A new Hearth Quay merchant could reach two parcels, neither of them Marsh Fell. In the unified entry, a freshly founded captain sees a priced territorial option and a freight lead. The regional directory takes one button until opened. The loft displays its holder, expiration tide and available order beside the drying rack. The original mast pennant and slim nameplate take their visual cue from the object-local feedback in the previously reviewed [ThinMatrix HomeGrown devlog at 8:34](https://youtu.be/WTUB5HXJs94?t=514).

On the new rules a headless Chrome campaign used two independent captains and the autonomous Heather League. Both players picked their desert source and filed ordinary barge orders. Both closed their profiles, the local Node process stopped, and the normal game command reopened the original SQLite database with the same orders, seats and deadline. With 12-second wall-clock tides, Glasswake earned its stamp T9, paid one of its five credits T10, and landed a crew on Marsh Fell T11. Willow Hands won the next berth against Heather T14. Glasswake kept the hill and lost its isolated supply. Willow landed three crew and took the hill T15. Heather earned its own stamp with a working net, won the pier T18 and captured the hill T19. A competing captain's public projection stayed identical across the other's private filing. The 390 px proof is `outputs/working-berth/willow-berth.png` and the local replication command is `npm.cmd run world:play:browser -- --capture`.

A separate crown acquired land on its first settlement using only the keyboard. Focus moved to the selected tile. Its charter then reopened with WebGL disabled and the public berth terms visible in the ledger. On the 390 px merchant layout, the test tapped the region index and the berth application, checked the action height and viewport bounds, and ran with reduced motion.

Across 96 more simulated tides with autonomous incumbents the berth was occupied for 16, with a longest continuous run of four. A late free merchant could still see a paid landing and funded freight. This is one policy on one authored coast. It leaves coordinated fleets, a full human table and physical phone handling for playtest.

The persistent-world suite passed 89 checks, the existing match suite passed 48, and the isolated local Worker/D1 suite passed five. The D1 check opened an actual earlier revision with a pending order, upgraded after catch-up, reopened a private berth application on a cold runtime and settled simultaneous reads with one award and one debit. The prior Rainward browser replay also passed on its original rules. Two pending orders survived restart, its high-water and low-water cargoes arrived at Alder on T9 and T12, and one hawser lifted both timbers on T13. The preview Worker and migrations built locally. Hosted identity recovery for the future world, a production-equivalent restore and an unattended writer on its own database remain launch gates. The migration rehearsal is described in `world/README.md`.

## Rainward loom, flooded sill and Alder ferry

The Rainward Weald adds 33 mapped land hexes west of Pearl Roads. A high river makes the gravel sill navigable on three of every eight boarding tides. The alternative skirts the sill at Kingfisher Bend and runs in low water. The route fixture checks the water waypoints against all four regions.

Two profiles entered a three-region world with an Arctic pitch order and a coastal landing already filed. Both charters, orders, deadlines, claims, relief ledgers and journals survived the extension. The old sled loaded and the old landing secured its tile. The Crownleaf weaver commissioned one hawser on tide 5, saw the warp on the frame on 6, collected the finished coil on 7 and boarded in high water on 8. Delivery on 9 put a physical line on the Alder rack. The animated passage uses the recorded boarding water and returns the gauge to the new low-water state after the canoe passes. A cold reopen and reduced motion show the current gauge immediately.

The Sedge House weaver picked the outer channel as the flood receded. After closing both profiles and restarting the server, that filed order loaded on tide 10, reached the bend on 11 and delivered on 12. One accepted twin lift on 13 spent three stores and one of the two coils, raised both timber loads, and reopened the ferry on 16. An exact-rule control with one ordinary timber order stayed closed until 20. Two ordinary timber orders also reopened on 16. Other tests covered the paired lay, reclaiming expired commissions, competition at a single loom, reserving finite rack space, a simultaneous twin tender and the two-store fallback when only one timber is left.

The Chrome playthrough covered Node/SQLite and local Worker/D1, private pending orders, keyboard filing, 390 px touch and reduced motion, as well as the WebGL-disabled ledger. The settled desktop loom averaged 30 fps in a one-second sample at 1240 × 760. Run `npm.cmd run world:jungle:browser -- --film` to record the loom, high-water passage and dockside delivery in a temporary world. The fixture advances the local clock and removes its database and browser profiles when finished. Installed Edge also passed the SQLite flow. An independent player decoded the final 1000 × 613 WebM (7.534 s); frames at 0.5, 4.65 and 7.2 seconds showed the working loom, loaded canoe at the sill and delivery at Alder.

ThinMatrix’s [second official HomeGrown gallery still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1894560/89096009fa43216d0c043454cded250080bc9444/ss_89096009fa43216d0c043454cded250080bc9444.600x338.jpg) makes the watering action legible against a patch of bare soil while tools stay at the edge. Compared against the first playable Crownleaf capture, the warp blended into the leaf roof and deck. The revised worksite has a dark beater behind pale warp strands, an open front eave and a clear gangway to the water. The phone result frames the working capstan and remaining coil beside the existing ferry. The three proofs in `outputs/rainward/` show the weaving, crossing and repair. How often a player would invest in two hawsers ahead of a later flood still needs human play.

## White Reach winter fishery

Two real Chrome profiles entered an existing Ochre world with a pending salt tender and coastal landing. After the northern region opened, both profiles recovered identical charters, pending orders, owners, journal and deadline. Filing a pitch run left the other account’s view identical. The sled left on tide 6 and reached Blue Gate on 7. Both browsers and the server closed before the tide-8 delivery. On reopening, the loft had the keg and the two reserved credits were paid once. The merchant’s earlier salt load also sold normally.

With breakup approaching on tide 8, Amber Strand quoted the sheltered boat at tide 12 versus tide 15 for ice runners. The merchant crewed it without spending a provision and earned one credit. Another shipment brought salt from Fennec. On tide 13 one of the loft’s two finished nets and one coastal salt became an additional smoked catch. A matched exact-rule control without pitch produced one fewer catch and retained one more salt. The two-berth limit was also tested with three competing charters and no charge to the unsuccessful bidder.

The same two-account migration, cold delivery and mixed freight sequence passed on local SQLite and the isolated Worker/D1 emulator. The on-screen state and rack mesh agreed at 390 px with reduced motion; the WebGL-disabled ledger exposed the same works balance. Installed Edge also completed the SQLite scenario. The close station rendered 30 frames per second over the 1.5-second settled Chrome sample at 1240 × 760. The cutter film contains real normal-motion gameplay. A separate Chrome player decoded the 1000 × 613 WebM, reported 8.067 seconds, and sought to second 6. `npm.cmd run world:arctic:browser -- --film` reproduces it; the browser clock advances only through the harness. These checks use local synthetic identities and a local clock.

The first capture placed the net loft behind an existing hill. Moving the works onto a piled pier and lowering the phone slip exposed the individual cork floats, remaining hung net and delivered keg. The two regional shortcuts now sit alongside one another at either width. We compared the close, overview and phone captures with ThinMatrix’s [official cabbage-and-toolstrip gameplay still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1894560/570cc596f81262cc7aaed5775a9a57e1fe53c8eb/ss_570cc596f81262cc7aaed5775a9a57e1fe53c8eb.600x338.jpg), guided by the previously verified [devlog at 8:34](https://youtu.be/WTUB5HXJs94?t=514). The low-contrast ground and compact anchored readout informed the result. Direct video replay was throttled. The original procedural art and its restore dependencies are listed in `world/ART-SOURCES.md`.

## Salt on the water

The gameplay close-up was compared at the same camera position on tide 5 with `9329657`. In the original the pack animals glided stiffly, salt pools resembled identical ponds, and the caravan disappeared into a loaded boat. ThinMatrix's [official first Steam gameplay screenshot](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1894560/570cc596f81262cc7aaed5775a9a57e1fe53c8eb/ss_570cc596f81262cc7aaed5775a9a57e1fe53c8eb.600x338.jpg) shows short directional shadows, rounded foreground objects, and a compact anchored readout. We also used the coordinating reviewer's verified devlog observations at 5:08, 8:34 and 13:43. Direct video replay was throttled here.

The salt pans now have broken chalk rims, exposed crystals and a rake. Mesas carry asymmetric ledges and dunes have a bright crest and a steeper lee face. A walking diagonal gait distinguishes the pannier train from the shallow canopied salt lighter. A legal well-route load reaches Sirocco on tide 7. Two models share the scene while twin sacks lift to the lighter, then the loaded lighter sails the charted wet path and discharges at Galehaven on tide 8. The private receipt and public yard stock agree after the handoff. The inset stays on the landward side. Its four pictorial stops can be tapped or focused before the next tide. Reduced motion and a cold reopen go directly to the settled pose.

Run `npm.cmd run world:regions:browser -- --film` for the actual viewport movie, desktop close and strategic views, transfer still and phone receipt under `outputs/ochre-voyage/`. The matched earlier captures remain in `outputs/ochre-march/`. This run observes the visual walking, transfer, sailing and unloading phases and the authoritative five-credit settlement. A separate Chrome player decoded the 1000 × 613 WebM, reported 11.067 seconds and sought to second 8. The ordinary Worker/D1 run closes both profiles before the sale.

## The salt factor and direct market access

Three independent Chrome profiles filed at Rose Steps for tide 10. Two ordinary tenders received its two salt loads. The third trader had used its tide-9 order and one of five earned credits to retain a Fennec factor. After both the SQLite server and the trader’s browser restarted, it bought the surplus Fennec load for the usual two. The matched deterministic control without a factor missed tide 10 and loaded on tide 11 by refiling manually. A separate exact-rule case sent a fifth charter directly to Fennec. That newcomer took its last load, the factor’s client kept four trade credits, and the unused six-tide mandate expired without another charge.

Run `npm.cmd run world:regions:browser -- --factor` for the three-profile playthrough, or add `--worker` for a separate local D1 cold-start case. In the Worker case a returning fixture account recovered its paid mandate, another account saw its own orders alone, and an ordinary Rose win left the fallback available. The scenarios establish order priority and recoverability. How often a human will spend an order to insure the following sailings remains a playtest question.

## Ochre March and the persistent coast

Two independent browser profiles first played a relief coast with inland trade absent. They founded a merchant and a crown and filed a coastal landing. After restart with the region enabled, both profiles recovered the same private kingdom, coast owners, due time, journal and relief state. The saved landing subsequently secured its target. The same sequence passed on Chrome/SQLite, installed Edge/SQLite and Chrome/local Worker/D1 with independent local fixture accounts. Closing both profiles and rebuilding the Worker emulator preserved the loaded cargo and each account's privacy.

| Actual play from tide 4 | Result |
|---|---|
| Ridge road or well and barge at Rose Steps | The public forecast quoted tide 10 by ridge versus 8 via the well. In a tide-8 opening, the ridge quoted 11 versus 12 by barge. Exact-rule voyages delivered at each quoted tide. |
| One funded load by barge | Loaded at Rose Steps on 5, reached Tamarisk Well on 6 and Sirocco Slip on 7. Both browsers closed before the tide-8 sale. Reopening credited five once, filled one of four salt spaces and reduced the next bid from five to three. |
| Second supplier and downstream production | The returning merchant filed at Fennec Pans. Tide 9 spent two of the five trade credits and the smokehouse consumed the first salt, producing one cured fish lot. A coast without imports also produced two lots from brine by tide 24. |
| Competition and recovery | The winner of a contested single load paid. The other charter kept its purchase funds and loaded at the alternate pan. A full yard held a real shipment until consumption freed space. A separate case redeemed trading credit once against available treasury capacity. |
| Privacy and controls | Filing the inland order left the other charter's private view identical. Keyboard route choice, 390 px tap controls, quiet reduced motion, no horizontal overflow, and a WebGL-disabled ledger return passed. |

The regional suite checks the barge's authored wet waypoints against the combined world footprint and the road points against land. The camera draws those same paths. Regional artwork was reviewed at close, strategic and 390 px scales against the coordinator-verified HomeGrown frames listed below. The first rendering repeated pairs of ponds and rows of stones, hid the pack animals behind the slip and drew the barge line over the mainland. The revised view clusters the salt crusts and palms, sculpts windward dune ridges, clears the pack train and traces the barge through connected water. The strategic view fits both inhabited regions.

Reproduce with `npm.cmd run world:regions:browser -- --capture` or `npm.cmd run world:regions:browser -- --worker`. Both use disposable local databases and accelerated time. Source provenance is in [the original-art inventory](world/ART-SOURCES.md). Actual captures are `outputs/ochre-march/rose-steps-loaded.png`, `shared-world.png` and `galehaven-receipt-phone.png`. The original packet movie decoded at 1000 × 613 for 8.4 seconds and sought to 6.3 seconds in Chrome. The combined local suite passed 71 world tests, four private-preview tests and 48 match tests. Long-campaign inland demand, real-human pricing and physical-phone frame times remain unmeasured.

## The packet deck and strategic chart

On the baseline, selecting a merchant's cutter with two funded tenders showed **Plot a landing**. At 390 px its slip tracked the land hex. The selected-object overview centred on that one harbour and left much of the archipelago off screen. The visual review used ThinMatrix's gameplay at [5:08](https://youtu.be/WTUB5HXJs94?t=308), [8:34](https://youtu.be/WTUB5HXJs94?t=514) and [13:43](https://youtu.be/WTUB5HXJs94?t=823). The coordinating reviewer verified the frames. Direct replay here was throttled. The comparison points were matte silhouettes, clustered ground detail, the slim tool strip and feedback beside the working object. The game's original cutter, loaded ochre lug, wheeled cart, timber jib and stowed arrival sail distinguish their jobs. Compare actual close, strategic and touch images against those principles on future art passes. Use another creator devlog when it better shows the interaction under review, and record the timestamp and observer.

* Desktop Chrome and a 390 × 844 reduced-motion touch viewport filed a sheltered sailing and withdrew it, then selected a posted Pearl Light berth, compared with the keyboard and filed the outer course. The server loaded at Reed Yards on tide 5, reached Heather Roads on 6, and credited three stores and two seals at Pearl Light on 7. The receiving quay held one receipt after a cold SQLite restart. The same playthrough passed on local Worker/D1 with a fresh profile signed into the returning fixture identity. The older two-account D1 warrant voyage still delivered on tide 43.
* Compare `outputs/packet-at-sea/before` with `outputs/packet-at-sea/after`. The latter contains the whole-chart view, an unobstructed loaded freighter, the quay handoff, phone receipt, compact ferry controls and real `relief-packet.webm` footage. The recording advances only the test clock. The brass receipt appears after animated unloading. Reduced motion shows the settled dock immediately. The original ferry proof stays in `outputs/coast-in-3d`.
* At 1240 × 760 on the RTX 4070 SUPER, the baseline cutter drew 30 fps, 12 draws, 94,863 triangles. Removing only the limiter in the test browser produced 60 fps. The revised cutter drew 30 fps, 11 draws and 94,633 triangles; the same diagnostic produced 60 fps. Both had 0.3 ms p95 CPU time inside the render submission. This does not measure GPU frame time. Idle rendering remains capped, with display-rate camera and freight motion on desktop. Seven landing selections reached the second animation frame in 30–32 ms. Reduced-motion idle and the background logbook stopped drawing.
* The ferry still filed real timber and reopened after two loads. Keyboard, pinch, touch, cold return and WebGL fallback passed. The final local regressions passed 65 world tests, four private-preview tests and 48 match tests. Physical-phone and human readability tests remain open.

## 3D persistent coast and Alder crossing

The local game opens on the same 120 authoritative land hexes in WebGL2. A batch of pickable terrain, buildings and vegetation carries the original hex IDs. Unit picking uses the player's own chart. Ordinary landings, relief, the ferry works and charter founding submit to the existing order and settlement handlers. The book button retains the complete earlier interface. The public match and hosted stores are outside this change.

* **SQLite, Chrome.** `npm.cmd run world:bridge -- --capture` founded Cairn Admiralty through the 3D view, filed two crew and took hex 24 on tide 5. The ferry was washed out on 15. One captain filed two separate two-store loads, on 15 and 16. Both were accepted, the ramp reopened on 18 and the journal recorded one reopening. The close and strategic camera retained the same ferry selection. A closed browser and restarted local SQLite server returned a phone profile to the same charter and repaired crossing.
* **Two independent accounts, local Worker and D1.** `npm.cmd run world:preview:browser -- --bridge` founded one crown and one merchant. Both submitted timber at 15. Reading the second account before and after the first submission returned identical private charts. With both profiles closed across a restart, two accepted loads settled on 16 and one opening on 17. Each returning player saw their own accepted receipt and the open crossing.
* **Input and fallback.** The same SQLite order, ferry repair, cold return and fallback scenario passed on installed Microsoft Edge as well as Chrome. Desktop keyboard selection and dismissal, 390 × 844 touch input, two-contact pinch, drag, ray-picked tile, own-unit selection, logbook return and reduced-motion stillness exercised. With WebGL unavailable, the engraved chart opened on the existing charter. A touch after pinching originally missed the controls; the deck now activates a stationary tap once and suppresses its delayed compatibility click.
* **Rendering measurement.** At 1240 × 760 on the local RTX 4070 SUPER, headless Chrome drew 30 frames/second with the 31 fps cap. Seven desktop landing selections took 31 ms each from click dispatch to the second animation frame. The canvas draw count stayed fixed for 500 ms behind the logbook and for 450 ms on an idle reduced-motion phone viewport. These samples do not establish physical-phone performance.
* **Regression and existing saves.** 65 world cases, four private-preview cases and 48 existing match cases passed. The revision 5 camp voyage and revision 6 earned-warrant voyage both passed through the existing logbook in local D1. World schema and tide rules are shared by both views.
* **Captures.** `outputs/coast-in-3d/` contains the harbour, chart overview, matching washout/repaired views, phone selection and two composed WebM recordings. Chrome decoded both 1000 × 613 recordings and sought to 75% of their duration. They use the harness's disposable clock to show scheduled tide changes in seconds.

The diorama art is original procedural geometry. The art-direction reference was the creator's public HomeGrown Steam screenshots. YouTube playback could not be verified directly in this environment. Physical phone thermals, Safari/WebKit rendering, six-human play and a hosted persistent coast remain separate gates.

## Earned exchange packets under charter churn

Run `node --test world/exchange.test.mjs` and `npm.cmd run world:preview:browser -- --exchange --capture-exchange`. In the original six-job Slate contest, an ordinary Slate-only entrant delivered on tide 79 in both revisions. An entrant serving both ports without a warrant made five Meridian deliveries and zero Slate. Serving both and spending warrants yielded the same five Meridian deliveries and Slate on tides 57 and 79. A contested pack-road sailing showed the cost: after Reedward took Slate on tide 45, ordinary cargo diverted and paid on 46, while the sealed crate landed unpaid on 48.

Three further 90-tide runs began at tides 161, 232 and 307. Under Slate-only competitors, an ordinary newcomer and an ordinary returning veteran each got their first Slate delivery after 4, 9 and 4 tides respectively, and two each over the full window. A repeat carrier serving both ports received 1/1/1 Slate jobs without warrants and 3/2/3 with them, alongside 7/7/8 Meridian jobs. When rivals served both companies, the exchange carrier won two Slate jobs and one Meridian job in each window. Fresh charter creation alone never earns a warrant. Exact account-level monopolization and perceived fairness under human coordination remain untested.

Two independent local Chrome profiles filed against one job in the Worker/D1 preview. The trader earned the licence in play, closed the profile, returned from a database restart, filed a sealed packet and delivered on tide 43. Each of the 18 settled tides had one journal entry. Three revision 5 fixtures matched archived 5ced796 state, 16 additional tides and 16 private views per fixture.

## Displaced-company relief under the original occupation

Run `node --test world/camps.test.mjs` for the deterministic comparisons. Both allies keep the original ports for all 78 settlements from tide 18 through 95. On revision 4 the last old call disappears on tide 23. A tide-23 entrant never sees a new relief job. On revision 5 the first available camp tender is on 25, the crate loads on 26, and Slate receives it on 29. The captain files articles, lands at Heather Watch on 31 and takes Keelbreaker Head on 38 after a separate Meridian delivery. By tide 95 the captain has made ten deliveries, keeps both titles, holds 19 relief standing and has 12 stores. At least one remote title was supplied for 27 planning windows. The two original anchorages stay closed.

| Late entry and policy | First eligible tender | Loaded | Delivered | First supplied holding |
| --- | ---: | ---: | ---: | ---: |
| T31, Meridian, outer waters; bids one tide after issue | 31 | 32 | 36 | 38 |
| T49, Slate, sheltered; bids one tide after issue | 54 | 55 | 62 | 64 |
| T72, Meridian, sheltered | 81 | 82 | 86 | 88 |
| T84, Slate, outer waters; bids two tides after issue | 91 | 92 | 95 | 97 |

The last variant runs two extra settlements to observe the landing. In a separate matched weather test, the same tide-30 Meridian commission arrived on 36 by sea after one tide of swell, or on 35 by the pack road. Both original quays are absent from both itineraries.

**Interruption.** From Reed Yards the occupier took tile 94 on 26, accumulated supplies and took Slate Downs on 31. The fast crate had arrived on 29. The slower crate was held at Heather Roads on 33. Keeping course lost the crate without pay on 34. Diverting the same crate after the warning instead delivered to Meridian on 35 when its berth was free. A competing Spice Gardens tender can win that berth ahead of the diversion. No duplicated bounty, reserve or articles are awarded on loss.

**Charter rings.** A seat-number-only draft awarded all six contested Slate jobs to the ring when it added one new charter per commission. With waiting priority, an unaffiliated captain continuously refiling against three fixed rivals received two of six jobs, first delivering on 57. With another new rival per commission it received one of six, delivering on 79. A captain switching issuers against the same Slate-focused ring delivered five Meridian crates, first on 35. The queue prevents new applicants cutting ahead of an established waiting claim. It does not establish unique human controllers, equal shares, or service under occupation of every approach. In an unopposed run, remote supply still required renewal or a separate land connection.

**Durability and compatibility.** In 390 px Chrome against temporary local Worker/D1, a fresh profile filed the sailing. The carrier closed and reopened across a cold runtime restart with the three-store payment on 29, took articles on 30 and landed on 31. D1 recorded one settlement per tide and one delivery. An independent replay using the actual `b743b72` engine and its revision-4 save matched serialized world state on all 78 settlements and all 234 compared visitor/merchant views, including a normal in-flight delivery. Expired escrow, repeated filing, insufficient stock, an unfunded issuer, lost camp and spent reserve are exercised independently. A camp issuer receiving carrier pay while its own blocked job refunds escrow finishes with the same treasury in either processing order. Phone capture is in `outputs/displaced-camps/slate-convoy-phone.png`.

## Revision 4 baseline: Alder flood and the two-station blockade

Revision 4 uses a warned five-settlement closure shared by the territorial ferry and one sheltered packet stretch. `node --test world/freshet.test.mjs` exercises the following fixed, deterministic scenarios. The two issuing NPCs retain their ordinary legal decisions.

| Choice from the same tide 5 crown and merchant opening | Measured consequence |
| --- | --- |
| Wait; keep the crown's usual orders | Lost remote supply for the tide 15 settlement, lost Pearl Roads on 18 and retook it on 21. Home remained held. |
| Prioritize Cairn Roads | The overland link supplied the depot on the crest. Another kingdom took the road on 16 and the depot fell on 19. |
| Landless merchant funds both loads | Paid four stores and used two orders. The ferry reopened on 16 instead of 20. With the same crown orders as the waiting case, the depot stayed held through 21. |
| Crown and merchant split the loads | Same reopening and closing title. The crown spent its tide 13 sortie on timber and delayed its capture of the depot until 14. |
| One actual crate, Spice Gardens to Pearl Light, filed on 16 | Outer waters delivered on 19. A repaired sheltered crossing delivered on 20. The unrepaired sheltered crossing held the crate at its waypoint on 19 and delivered on 21. Each ship settled the same three-store commission once. |

Three competing tenders on one crest consumed exactly four stores and filled two slots. The losing filer retained its stores. Replaying the same order produced one load, no standing or stock. With no later work, the crests on 51 and 87 cleared naturally for 56 and 92. Both original revision 2 and saved revision 3 reject the works order and preserve the old ferry.

**Prepared bloc.** An incumbent blocked the four Hearth landings. Its allies supplied and defended both article anchorages (68 and 107). Two merchants delivered to different issuers and obtained articles. Both watches held on 22 and 23. Each merchant had three of the six stores needed for a full-strength third attempt. When the same bloc instead seized the issuing quays (65 and 108) on 18 and posted watches there, both stations stayed closed for all 78 observed tides through 95. Existing calls cleared by 23 and no new ones appeared. One merchant relocated on 51 and established a supplied holding on 52. Geographic escape worked; a viable *pure relief-trading* response to indefinite occupation remains unproven. This scenario is a reason to test a third independent source of finite commerce before inviting a long-running competitive group.

**Actual UI.** Desktop crown and 390 px reduced-motion Chrome merchant used separate profiles on both SQLite and local Worker/D1. The warning was visible on 12; a private filing survived refresh; the two loads settled on 13 and 14. Both profiles closed before the second load settled. A cold restart returned the players on 15 with the correct flood dispatch, then the ferry reopened on 16. The returning merchant filed a sheltered sailing and received the three-store payout on the quoted tide 20. D1 recorded each tide 1–20 once. Local captures: `outputs/ferry-flood/timber-choice-phone.png` and `outputs/ferry-flood/alder-flood-desktop.png`. No hosted tests or clock changes.

## Local NPC pilotage and blockade comparison

`node --test world/roadsteads.test.mjs` replays the same Hearth Quay build from tide 4 to tide 26. At tide 17 the incumbent owns all four neighbouring landings (9, 24, 35, 36). Each new merchant has zero neutral home landings and keeps its original mooring throughout. The previous rules, and the new rules with the offer declined, leave both remote anchorages out of reach after the same relief deliveries.

| Challengers | Orders and measured result |
| --- | --- |
| One merchant | Delivered at tide 20, paid two stores and the tide 21 order, landed at Alder Roads on tide 22. Supply held through the tide 24 settlement. The tide 24 planning chart correctly shows that the next order has no remote supply. |
| Two cooperating merchants | Served separate funded commissions and each paid its own fee. Both landed on tide 22, one at Alder Roads and one at Heather Weald. Both held title at tide 26. Neither retained remote supply. |
| Two merchants against a prepared bloc | The incumbent's ally linked 28, 43 and 68 and posted its standing watch at 68. It held against maximum-strength raids on tides 22 and 23. On the final tide the attacker had three of the six stores needed to try again at full strength. The second merchant still took 107. |

The targeted checks cover same-commission competition, private pending articles, one fee for a repeated submission, unchanged terms at high score, station loss, expiry, bilateral local truce, JSON restart and revision 2 saves. Matching Node/SQLite and local Worker/D1 phone scenarios deliver at tide 7, file articles at 8, and land with two crew in a forecast surge at 9. Closing the browser and restarting across expiry returns the same owner at tide 12 with the remote tile out of supply. The local Worker records each tide 1–12 once. Phone evidence is in `outputs/harbour-articles/pearl-pilotage-phone.png`.

This is a fixed geographic pressure test. A landless charter could already move its mooring for one store. The new option keeps its home quay and gives it a second approach, at a higher cost and subject to finite demand. Long-run competition for both stations, especially a bloc occupying both, remains a human playtest question. Separate hosting approval is still pending.

## Owner playtest release candidate

**Local candidate.** Start with `npm.cmd run world:relief` and open `http://127.0.0.1:4188`. Found a crown in one browser profile and a free merchant in another. Preserve both profiles to return to their charters. All automated release checks below use disposable databases.

- `npm.cmd run world:browser -- --atlas` and `--atlas --reverse --proof-temp` tested both opening paths, with 1440 × 920 desktop Chrome and 390 × 844 touch emulation trading roles. The Outer Sound pennant opened a two-course comparison. Selecting the sheltered route preserved the map position and left the pending order unchanged. The manifest filed the selected course, and the crate reached Pearl Light on tide 52. Desktop keyboard activation and Escape restored focus, the touch target measured at least 44 × 44 CSS pixels, both routes stayed readable with reduced motion, and console and layout checks passed.
- `npm.cmd run world:browser -- --first-session --proof-temp` tested simultaneous private books. The crown filed and revised a landing twice. The merchant filed both freight courses in turn. Each revision left the **entire other profile's state response equal**. With both profiles closed, the server restarted before cutoff. The same browser identities recovered Cairn Roads and the original sealed freight course. Both profiles later closed across a second cold restart and four missed tides. The crown returned to secure the Alder ferry approach and the merchant retained a pilot after its delivery.
- Both the legacy match and persistent-world suites passed (48 and 40 tests). The separate freight diversion and paid pilot browser scenarios also passed. These checks establish local Chrome behavior with independent test profiles. Physical phones and live hosted player recovery remain unverified.

**Private Worker/D1 gate.** The complete Pearl Narrows app now runs in a separate local Worker. Run `npm.cmd run world:preview -- --fixture-accounts` and open port 4190. The two Worker integration tests passed: missing or other-owner identity and wrong origin were rejected; concurrent duplicate founding created one charter; concurrent bookings, returns, changed quays and ordered history matched the serialized SQLite views. Both previous-tide filings were rejected while two readers raced them to settle the missed cutoffs. A 31-tide absence settled in a first batch of 24 and a final seven, with four racing readers and one journal entry for each tide 1–39. Once all capital berths filled, a late arrival could still found a landless merchant with four stores and an available route or contract.

The real-clock bundle passed Chrome founding and return after workerd restart. With a test clock, the two-profile browser scenario checked private revisions in both directions, restored both sealed orders after closing the profiles and replacing workerd, then recovered the crown and merchant after a second restart and four missed tides. The crown opened the Alder ferry approach and the merchant earned two seals for the tide-7 delivery and retained pilots for tide 11. A separate D1 run settled the sheltered Pearl Light shipment on tide 52 with exactly one journal entry per tide. See [commands and release boundaries](world/preview/README.md).

**Account recovery.** Two synthetic identities completed the normal signed OIDC callback into isolated D1. Blank desktop (1440 × 920) and touch-emulated (390 × 844) Chrome contexts signed in again with no browser storage copied. They recovered the same private pending orders before cutoff and the correct four-tide briefings on a second return. The comparison test changed each account’s order while asserting equality of the other account’s whole response. Repeated founding from independent sessions created one seat. Expired or revoked sessions and a native owner without a Google session were refused. The original-schema D1 upgrade retained the serialized world and private checkpoint byte for byte. Linking required both verified sign-in and the old cookie; another account could not reuse it. The fixture gateway is disabled by default. Four private-preview integration tests, 40 world tests and 48 legacy match tests passed.

**Still gated:** approve an isolated owner-private Site and D1, configure its own Google callback and native owner, then verify real sign-in, rejoin and access denial on its HTTPS origin. This work used local synthetic accounts only. Desktop and phone captures are in `outputs/account-return/crown-desktop.png` and `outputs/account-return/merchant-phone.png`.

Local gameplay captures: `outputs/passage-comparison/01-alder-ferry-recovery-desktop.png` and `outputs/passage-comparison/02-compare-passages-phone.png`.

## Living coast atlas

From a fresh local Pearl Narrows world, run `npm.cmd run world:browser -- --atlas`. Run again with `--atlas --reverse --proof-temp` to swap the desktop (1440 × 920) and touch-emulated phone (390 × 844) between founding crown and free merchant. Each run opens two independent Chrome profiles. The clock advances through ordinary settlement and checks each tide for duplicate advancement.

- The crown settled Cairn Roads and Pearl Roads. At tide 8 Heather League raided Cairn Roads, while Pearl Roads stayed in crown hands with a broken supply cord and a threat possible from tide 9. The test checks those distinct symbols and tile names, six different capital silhouettes, the protected shield, supplied land, directional keyboard focus, and all 120 selectable tiles.
- At tide 48 the same Pearl Company commission from Spice Gardens faced an Outer Sound hold on tides 51–52, for arrival on 53. Switching to the inside passage changed the pennant to **Bypass** and lowered the arrival quote to 52. The captain filed the order and the receiving port actually accepted its crate on tide 52 in both runs.
- The route animation uses two short strokes, each limited to two 1.45-second cycles. The browser checked the computed timings, static reduced-motion presentation, and no replay on reselecting the same course. Both viewport assignments passed the horizontal overflow check and produced zero browser console or uncaught page errors.
- On this Windows PC ten focus-and-activate scope changes averaged 7 ms at `51a902c` and 8 ms after the art pass in local desktop Chrome. The test includes Playwright input overhead. The blockade and freight SVGs respectively contained 487/532 elements before and 750/807 after, including reusable drawing definitions. GPU power and physical controller or phone input remain unmeasured.
- All 40 persistent-world and 48 legacy match tests passed. Existing browser scenarios also passed for opening choices across a cold restart, Alder Ferry recovery after four idle tides, and independent private orders on the older world. The renderer reads the existing viewer state. No save migration is needed.

Local captures are `outputs/living-coast/01-pearl-roads-blockade.png` and `outputs/living-coast/02-outer-sound-forecast-phone.png`. These playthroughs use disposable databases and do not contact either deployed Site.

## Persistent world pilot

The separate loopback game, its two-browser restart scenario, four-writer local D1 test, 60-tide economy checks, and public-launch gates are recorded in [the world pilot](world/README.md). Its SQLite file and experimental D1 schema are independent of all match saves. Run `npm.cmd run world:test` and `npm.cmd run world:browser` from the root.

The Pearl Narrows adds a matched 22-tide coalition scenario at three arrival times. Run `npm.cmd run world:browser -- --coast` for the real browser blockade, four idle tides, ferry recovery and saved watch post. The exact positions are captured in `outputs/pearl-narrows/Pearl Narrows - blockaded harbour.png` and `outputs/pearl-narrows/Pearl Narrows - relief crossing.png`. The scripted encounters and remaining abuse gates are documented in the pilot rules.

Full and dormant berths, same-identity retries, cross-port fairness, legacy save opening, return acknowledgments and sustained pressure on an overflow kingdom are covered by the world suite. Run `npm.cmd run world:browser -- --return` to play the forty-tide return, two numbered recovery choices and second queued landing. The [world pilot measurements](world/README.md) give the exact outcomes, limits and local capture paths.

The relief pilot adds a seven-test economic and recovery suite in `world/relief.test.mjs`. Run `npm.cmd run world:browser -- --relief` for a keyboard booking, refresh, touch diversion and absent return. The real captures are in `outputs/storm-relief/`. Paired route timings, paid versus returned escrow, affiliated charter pressure and remaining playtest questions are in [Storm relief](world/README.md#storm-relief).

The separate owner-private [clock trial and restore evidence](world/clock-trial/EVIDENCE.md) records the actual scheduled receipt, missed deadline, replay, both reopened fixture briefings and confirmed pause. Run `node --test world/clock-trial/trial.test.mjs` for reproducible Worker and D1 checks. `npm.cmd run world:browser -- --pilots` exercises a bonded landless charter spending six stores on a public crossing and a second charter using it by touch.

### A first kingdom on an empty coast

Run `npm.cmd run world:browser -- --first-session` against a disposable local relief save. The test opens two independent Chrome profiles, with a keyboard on a 1440×920 desktop and touch plus reduced motion at 390×844. Before this pass the fresh phone’s name field started at y=1,222, all new founders received land while capitals were open, and the crown landed in a freight manifest. The field now starts at y=328 and remains in the first viewport after selecting a merchant mooring.

- The first visitor chose Free merchant, loaded one crate at Reed Yards for Pearl Light, and earned two seals on delivery at tide 7. No interim founder accounts were used. The four starting stores and the public quay left Hearth Quay and its estate available for the next founder.
- The second visitor took a crown, reloaded their coast, folded and reopened the note, then plotted and filed a three-store landing by keyboard. They could replace the filed order through the regular book before cutoff. The crown took Cairn Roads on tide 5 and Pearl Roads on tide 6. Their standing watch subsequently held the spice estate.
- Both profiles closed. The local HTTP server and both SQLite handles restarted across four missed tides. The crown saw the lost road and depot, chose the alternate ferry approach and acquired Alder Weald on tide 11. The landless merchant saw its delivery and hired Heather passage pilots on the same tide. Pencilled orders spent nothing and stayed off the server until filed. A rival view omitted private orders.
- The regular clock remains six hours per tide. This browser fixture advances its clock to exercise several days. The cases establish that both paths work, including touch targets, editable orders and keyboard focus. Comprehension by an unaided human and physical-phone ergonomics still need observation.

The Windows relief launcher served both choices at port 4188. All 40 local world tests and 48 legacy match tests passed. Serialized saves from `b712765` matched the old state and journals for 48 more tides on each of the three local coasts. Separate browser regressions covered the berth register, granary capture, relief diversion and forty-tide return.

Local captures are in `outputs/first-session/` including `00-choose-your-charter-phone.png`, `01-merchant-first-tide-phone.png` and `02-reopen-alder-ferry.png`.

### 120-tide campaign and relief berths

Across 60 integrated campaigns, three policies rotated through the same three starting crowns. A fourth active charter arrived 16 tides later, starting landless. The rush policy buys affordable territory with a preference for producers. The compact policy watches threatened holdings, stops at three linked sites and invests in a granary. The merchant bids on service seals and travel time. The late charter competes for freight and seeks one landing. The two established companies either keep raiding together or hold their four-tide staging positions and continue trading. Each comparison runs 120 tides, with both freight rules. Fixed arrival offsets were 0, 5 and 13. Offsets 7 and 19 were held back until the berth rule was fixed. The coast and weather are deterministic.

| Held-out result | Calendar order | Shared berth register |
| --- | --- | --- |
| Worst consecutive head-to-head lost bids, offset 7 / 19, equal guilds over 144 tides | 16 / 18 | 2 / 2 |
| Head-to-head wins by charter at offset 19 | 19 / 1 | 9 / 8 |
| Delivered crates, established merchant / late charter, six blockaded tables | 84 / 14 | 58 / 40 |
| Real routes used by late charters across those tables | 2 | 3, including the sheltered Spice Gardens–Reed Yards passage |
| Elapsed tides without cargo or an affordable commission, worst late charter | 13 | 14 |

Under blockade, the rush averaged 5.67 holdings at the end versus 6.67 with the companies only staging. It regained 63 lost titles across the six held-out blockaded tables, with an eight-tide maximum completed recovery. Fourteen titles remained lost at the end, the oldest for 115 tides. Losses include arrears. Compact realms ended with three holdings, built six granaries and lost no titles. Their sampled sites funded no foreign harvests. The coalition peaked at 11 of 120 hexes. At least 96 hexes remained neutral, with 8–9 distinct vacant hexes immediately reachable at an affordable filing price across the four active player policies at the end.

A second siege scenario kept the depot as the defender’s objective while a merchant and compact crown played elsewhere. Across the two held-out phases the direct route supplied Pearl Roads for 31 and 29 of 120 tides. Using the ferry and moving the watch supplied it for 65 and 87 tides despite 91 and 99 raids. Its longest interruption was seven tides, versus 18 on the direct approach. The ferry was the only supply route for 28 and 39 tides.

In the fixed equal-guild trials the longest losing streak fell from 15–17 contested commissions to two. In a separate six-applicant run from phase zero, the same 23 crates funded a distribution of 6/1/4/2/7/3 under the old rule and 3/4/4/4/4/4 under the new one. The narrower spread measures access to finite work. Extra accounts can still gain additional places in a queue, and long quiet periods without a funded commission remain. The scripts cover a sparse coast, two issuing stations and defined policies. They do not establish human preferences, a saturated world or resistance to coordinated account creation.

Two independent Chrome captains used the map seals and filed twice for Reed Yards. The first delivered on tide 7 across a browser and SQLite restart. The other delivered on tide 21. The 390 px reduced-motion view told the previous carrier that other filers had first call. Actual captures are in `outputs/berth-register/01-station-register.png` and `02-station-register-phone.png`. A serialized `719ffad` relief save with rival bids pending matched the old engine state and journal for 144 further tides. The local pass recorded 39 passing world tests and 48 passing legacy match tests. The older relief diversion and offline-delivery browser scenario also passed. Reproduce using the commands in the [world rules](world/README.md#the-shared-berth-register).

### Granary charters

Run `npm.cmd run world:relief` to play, `npm.cmd run world:test` for the deterministic comparisons and `npm.cmd run world:browser -- --houses` for the two-captain browser replay.

- At tide 8, a one-holding Alder Parish saved the two-holding Crown of Tern’s spice harvest. The depot held two lots versus one in the matched unbuilt world. The keeper earned one extra seal. Building crown and parish houses together consumed only the crown’s barrel and paid no parish seal.
- Pearl Roads lost its supply line on tide 8. In a paired tide with the attackers holding position, waiting left one barrel. Paying for the alternate crossing through Alder Weald restored supply and brought the stock to two. With the original attackers still advancing, Pearl Roads fell on tide 9. Its empty walls had a three-store refit quote. A late builder paid zero for a site cut off at settlement.
- Two Chrome profiles closed with construction pending. The loopback server and both SQLite handles closed. After three missed tides the returning keeper saw one opening, one grant and one restock. The recipient saw the correct grant and could not see the keeper’s reserves. The 390 px reduced-motion touch client captured the site on tide 10. Desktop charter filing worked by keyboard. Screens from the replay are in `outputs/granary-charters/01-alder-parish-granary.png` and `02-neighbouring-harvest-phone.png`.
- Loaded serialized original, Pearl Narrows and storm-relief states generated by commit `66b4aca`. Without a new charter order, every kingdom, holding, harvest and journal entry matched the earlier engine for 48 additional tides on each coast. The existing harbour-pilot and return browser flows also ran against temporary databases.
- The paired cases establish an effect and an opportunity cost. Physical-phone ergonomics, long-run human preferences and whether NPCs should commission their own granaries remain open. The private scheduled trial retains its frozen fixture release. Its source allowlist predates the granary module. Reproducing that release should use its pinned code revision. A future fixture rebuild from the settlement branch would need an explicit packager update.

The Windows relief launcher served the chart, module and empty tide-4 house list on port 4188 from an isolated save. All 36 world checks and 48 legacy match checks passed.

## Expedition interception

Run `node tests/browser.mjs --charter-window` from this checkout. The six-seat setup replays ten seasons of legal orders. In season eleven House Azure seals its petition privately. One opponent musters four additional companies at Tern Spice Gardens. When the declaration becomes public, two independent opponents can reach the same Cairn Roads roadstead from different directions. The desktop captain can follow the chart warning with the keyboard. The 390 px, reduced-motion captain can plot from the notice, adjust companies and submit by touch.

- Tern Spice Gardens sends six against three standing guard. Rowan Roads sends four, with a Cartography bonus, against the same three. The roadstead changes hands when both march. The charter lapses and season thirteen opens. Each march also interrupts the charter independently in the exact-rule regression. With both opponents idle, Azure wins after season twelve.
- Refreshing after one opponent seals preserves the other captain’s own marked approach. It exposes neither the sealed order nor its source. An out-of-range seat gets the public house and deadline, with no suggested route, roadstead location or battle detail.
- The inspector lists legal marches against *visible* charter holdings, ranked by standing strength and roadstead terrain. The seat cannot know whether everyone else will stand still or which enemy holdings are linked. Launch conditions and combat rules are unchanged.
- The desktop capture exposed an inherited sidebar height that left roughly half the inspector empty under the charter. The declaration now sizes to its contents, with a browser height regression for this fixture.
- Remaining human playtest question: can a first-time captain choose between countering a charter and pursuing their own victory under the season deadline?

## Definition of done

A local release candidate must install from its lockfile on Windows and play from the normal server entry. Independent browser profiles must be able to create, join, plan simultaneously, reconnect, resolve contested provinces and finish matches. Every victory route needs a full browser match. The server must enforce orders, accounts, visibility and deadlines. Desktop and touch layouts need visual inspection. The board must support distinct approaches to a contested objective and a played recovery after territorial loss. Check opening policies from rotated seats at two and six players, then verify the strategic choices in independent browser profiles. A sealed seat must survive offline resolution on both Node and the local Sites Worker, including a closed phone, with fog and a readable return report. Production Google verification requires dedicated credentials and the intended origin.

## Great Soundings flagship

Launch `npm.cmd start` in the checkout and open `http://127.0.0.1:4173`. **Host a table** selects the 120-province flagship. Use **Play solo · Great Soundings** to try it alone, or select a 24-province chart for a shorter match.

| Gate | Reproduce and inspect |
| --- | --- |
| Rules and saves | `npm.cmd test`. Exercise all 2–6 seat counts and six rotations, real land adjacency, both early victory objectives, season 18 council, visibility and estate income. Reload a Node process with a resolved flagship practice save, a sealed legacy plan and a saved Needle Straits game. |
| Topology and trade | `node scripts/soundings-audit.mjs`. Two 55-province continents, three relay islands, 224 military edges and 12 freight ports. All 132 directed buyer pairs checked over 24 tides. Forty pairs reverse the more attractive route by estimated margin per travel season. The audit also plays 432 rotated policy matches. See [results by policy and harbour](BALANCE.md). |
| Full flagship match | `node tests/browser.mjs --soundings`. Ran the public welcome, host and join controls with three independent profiles in both Chrome and Edge. A touch seat seals Banking, closes, then rejoins the same seat after the other two advance. Check fog, receipt, chronicle, linked estate, region jump, arrow-key selection, desktop pan, alternate freight courses and a complete 18-season council game. The rendering test checks every harbour-pair track for adjacent water waypoints. Selected courses, forecasts and moving vessels use that same channel. Also exercise the named flagship practice entry, both automa and refresh. |
| Local Sites storage | `npm.cmd run test:sites`. Two Edge profiles open the default flagship with fixture identities. Seal, refresh and resolve. Restart the Worker with the same D1 database and compare the entire private season-two view, including 120 cell slots and twelve markets. The same suite retains its six-house Needle Straits restart, concurrent seals, deadline and cargo settlement. |
| Quick chart regressions | `npm.cmd run test:charts` and `npm.cmd run test:first-watch`. Edge completed both quick charts to council with contested landings, freight and rejoin. Needle Straits touch practice reached a verdict. Lantern practice recovered from an invalid order and resolved a revised order book. |
| Offline regressions | `npm.cmd run test:reconnect`. Four real-browser scenarios passed across Node and the local Worker, including three independent seats, a closed phone, private freight and exactly one settlement. |

Actual gameplay captures are [desktop overview](output/playwright/soundings-overview.png), [390 × 844 reduced-motion close-up](output/playwright/soundings-phone.png) and [merchant route comparison](output/playwright/soundings-trade.png). These are local browser profiles and viewport emulation. Physical touch, a six-human flagship table and live hosted identity remain open. Six-seat starting-harbour balance particularly needs human testing.

### Briar Quay opening pass

- `npm.cmd test` passed 39 tests, including continued play from an old D13 opening and a new D11 opening.
- `node tests/browser.mjs --opening-pair` opens two legal season-one flagship saves generated with starting rotations 0 and 2. The active captain uses the Chrome UI. Five authenticated companion seats pass through the local API. Both games have identical starting stock, cargo, load and destination. Two Indigo from Briar Quay to Sunport returned two coin above cost by coastal relay in season 4 under the following wind, or by open passage in season 2 under clear skies. In each case the other course quoted zero net. Settlement and the captain’s receipt matched both estimates. [Squall and following wind](output/playwright/soundings-forecast-coast.png) · [Clear passage](output/playwright/soundings-forecast-passage.png)
- On the 390 × 844 reduced-motion touch profile, a tap just inside the east edge of D11 selected the supplied three-company highland. Right Arrow followed by Enter selected the adjacent focus target and retained keyboard focus through redraw.
- `node tests/browser.mjs --soundings` completed a live, separately created 18-season match with three independent profiles, 54 sealed books, 15 marches, six bookings and a cold rejoin. Touch practice and the local Sites Worker/D1 restart suite passed. The matched route scenarios use deterministic starting saves. The full match uses normal host and join controls.
- The [paired opening report](BALANCE.md) records the fresh-seed geographic improvement, remaining research advantage and weaker merchant results. Physical phones and six-human play remain release gates.

### Public expedition window

- `node tests/browser.mjs --charter-window` uses two copies of a season-eleven position reached by ten seasons of legal orders. The same cases passed in installed Chrome and Edge. Two independent browser profiles control Evensong and Kingsport. The four other seats pass through the authenticated local API. Evensong seals a declaration. The rival refreshes before resolution and sees nothing, then sees the public notice after combat. From the same position, passing allows a season-twelve expedition win; opening the notice from Market and marching to the scouted roadstead stops it and opens season thirteen. [Phone notice from the response season](output/playwright/soundings-charter-notice.png)
- `npm.cmd test` verifies that a distant seat receives only the public house and due season, with the target and battle hidden. It checks a private failed petition, one payment, no repeat declaration, serialized pending state, the season 17/18 boundary, a pre-existing flagship lobby and immediate-launch saves. Older clients receive a reload message before joining a new-rules flagship.
- The normal host/join/refresh flagship game reached season 18 with 54 sealed books, 13 marches, six freight bookings and a cold rejoin. All 41 engine/server tests, local Worker/D1 persistence and four Node/Worker browser reconnect cases passed. The matched freight comparison passed again with the original route captures preserved. See the [fixed and fresh policy comparison](BALANCE.md).

## Computer captains

Run `npm.cmd test`, `node tests/browser.mjs --computers` and `npm.cmd run test:sites`. The browser scenario works through the welcome and lobby controls, seals actual orders, closes the guest profile and rejoins the same human seat. Its postgame checks count the computer captains' settled freight receipts and final holdings in the disposable local save.

| Browser | Great Soundings solo, one human and five computers | Great Soundings shared, two humans with Trade and Discovery computers |
| --- | --- | --- |
| Chrome | Season 16 expedition. Computers settled eight freight deliveries and held 8–17 tiles each. | Season 18 council. Computers settled nine deliveries and held 14 and 18 tiles. |
| Edge | Season 14 expedition. Computers settled seven deliveries and held 8–16 tiles each. | Season 12 expedition. Computers settled six deliveries and held 12 and 13 tiles. |

- All 44 engine and Node tests passed. They exercise one to five rivals, host-only roster changes, stale edits, capacity, distinct legal opening orders, visible charter responses and unchanged decisions when hidden holdings or an opponent's sealed orders change. An actual Node process restart preserves a sealed human plan, the second human's unsealed seat and both computer captains.
- The local Sites Worker/D1 suite passed with an Edge client. It checks a solo Discovery opponent, a mixed table surviving Worker disposal and recreation, guest roster permissions, Banking and freight after resolution, and the existing all-human deadline and concurrency cases.
- The separate three-human flagship regression reached the season 18 council with 54 sealed order books, 14 marches, six freight bookings and a cold rejoin. The touch practice opening, first-watch guide and merchant practice playthrough also passed. No physical-phone or human playtest was part of this pass.
- [Solo strategy controls](output/playwright/computer-solo-setup.png) and [mixed lobby before setting sail](output/playwright/computer-mixed-lobby.png) are captures of the local game. The browser and D1 runs cover local runtimes only.

## Pilot’s sailing orders

On a real season-two ship the Market offered Wait one tide without its delivery estimate. The main action also suggested waiting, although the booked route sailed automatically. A captain now compares continuing, sheltering and inspecting an alternate port from the same bill of lading. The card uses only the public market and the captain’s own ship. The flagship trade bot may act on a materially better diversion; existing saves retain their original bot policy.

The matched six-seat Chrome scenarios reached Sunport at +2 on two different tides. From Briar in one of those scenarios the alternative Kingsport delivery quoted +6 in S02, the booked Sunport shipment +2 in S04, and shelter +2 in S06. Touch and keyboard selection, order undo and the actual Sunport receipt passed. The engine also resolved alternate actions independently and checked the predicted net, ETA, handling and single receipt. [Desktop game](output/sailing-orders/sailing-orders-desktop.png) · [Phone-width game](output/sailing-orders/sailing-orders-phone.png).

The paired policy comparison runs with `node scripts/sailing-audit.mjs`. Across 96 games, two seeds, duels and six-seat tables, the old and new bots had identical outcomes. None chose to divert on those openings. Trading captains booked profitable short runs (450/444 net across the duel samples and 998/1122 in the six-seat samples), and won 12 of 24 duels and 6 of 24 six-seat matches under both policies. An initial audit read winner records as seat indices; the corrected audit explicitly reconciles all winners. This sample measures these bots and openings. It does not establish human win rates. Longer, legitimately booked shipments in the deterministic tests did trigger diversions.

Public version 3 preserved the Google session and season-two save. A live guest booked one cedar for 2 coin, inspected a diversion to Mirror Steps and sold in season 2 for 5 coin. Refresh restored the guest receipt. The verified Google-only release remains available as version 2.

## Regional packet service

An initial experiment awarded stamps for local deliveries. Every merchant commissioned the specialty, and most cargo earned stamps while following existing short routes. That experiment was rejected. New Great Soundings tables instead require a voyage spanning at least three coastal links, a new destination, the sought good, a two-lot load and a clearing bid of at least four. Other players can suppress a seal by delivering competing inventory. The fog-filtered personal log and the earned wax impression on the atlas use settled sales.

In twelve six-seat games on the fresh 4127 seat shuffle, 11 of 24 trade captains commissioned packets, earned 28 seals, and recorded two diversions. Compared with the prior trading policy, deliveries fell from 182 to 178, net freight income from 1092 to 1056, and combined trade renown rose from 878 to 946. Both won 3 of 12. In the paired duels, 3 of 12 merchants commissioned and won 3 games overall under both policies. Results include territorial play and are a small scripted sample. The deterministic suite checks the same port clearing at four for an uncontested seller versus three for both sellers arriving together, no duplicate seals, private receipts, legacy acceptance and exact-once settlement. A 390-pixel reduced-motion Chrome voyage commissioned by keyboard, shipped through the ordinary UI and recovered its sealed customs book after refresh. [Phone customs book](output/sailing-orders/packet-customs-phone.png)

Public version 4 deployed from Sites source `841da539e3d4b432c96895e5a1164b857e2898b7` on environment revision 5. Local release `6fcf520` has the same source tree. On the hosted D1 game, an old guest receipt survived reload, and Google signed in without a Site identity. A new practice captain commissioned Packet service, loaded two saffron for four coin, and took the exposed passage to Pearl Roads. The season-four delivery paid ten coin and awarded three renown. Refresh retained the sealed map marker and the 1/12 customs book. One browser open across rollout showed the previous shipyard choices until refreshed. No second real Google account or physical phone participated.

The dedicated Google project showed External / Testing. The game requests only openid, email and profile. Google's [audience documentation](https://support.google.com/cloud/answer/15549945) explicitly exempts this identity-only flow from the test-user list requirement. The Cloud audience was inspected read-only.

**Crossing legibility.** The v4 Market showed a Kingsport coastal ETA but did not identify the intermediate calls. Trace course now frames one complete legal leg, draws a numbered directional marker and gives both named ports, the scheduled arrival and the sailing weather. The narrower view keeps the route visible through its offshore bends. A rain label that previously obscured the captain's ship now sits beside it. A loaded vessel carries one deck bundle per actual lot. Only a captain's own cargo is drawn.

The two matched Great Soundings browser voyages verified every displayed endpoint and tide against the route quote, checked that sampled points on every inspected curve stayed within the camera, then completed the original purchases. Coastal +2 arrived in S04; passage +2 arrived in S02. All 21 flagship freight links fit in either direction in deterministic geometry checks. The phone test used 390 × 844 with touch and reduced motion. [Phone route](output/sailing-orders/crossing-phone.png) · [Desktop route and cargo](output/sailing-orders/crossing-desktop.png). No rules or seat data changed.

**Iteration backlog.** Assess whether rival discovery progress gives enough warning before the public declaration and whether an independent player can identify a legal interception from the chart. Physical-phone and human table testing remain separate gates.

## Google-only hosted authentication

`npm.cmd run test:sites` covers the compiled public Worker with the Google code exchange and signed local issuer fixture, two browser identities sharing a display email, host/join/seal, legacy seat recovery, logout and expiry. It exercises guest muster, guest ticket recovery after refresh and the inability of a guest ticket to enter an account table. The reconnect suite uses the same callback-issued sessions in the Worker. Ordinary players use Google only; the native Sites gate is no longer part of the game.

The public Sites version 2 deployment succeeded on environment revision 5. Its source `d34d174` and local commit `f652510` have the same Git tree. In Chrome, before upgrading, the v1 identity endpoint showed no Site identity. After upgrading, the same browser signed in through the real Google chooser, created a table, refreshed, signed out, signed back in and used its code to reclaim the sole host seat. The same account recovered its pre-upgrade hosted lobby and its original solo voyage in season 02 with 10 companies at Sunport. The 44 engine/Node tests, four browser reconnect cases, and compiled Worker tests passed. Second-account live Google multiplayer remains unverified.

## Owner-private Sites deployment, 2026-12-01

Sites published version 1 at [Crownreach](https://crownreach.rgagnier06.chatgpt.site). Its access policy listed the owner alone and no groups. The deployed source commit `01b07e66abaea361ef949e906d8fc89cd6b4ecfb` and local commit `5a10ce6` have the same Git tree. The deployed Worker uses environment revision 1.

In a signed-in desktop Chrome session the owner opened Great Soundings, selected the default Trade and Expansion opponents, mustered three companies at Sunport and sealed the order. Reloading restored season two, both computer captains and the season-one muster entry in Chronicle. The hosted D1 inspector showed the rooms, account_links and link_requests tables, and one room at revision two. A separate browser without a session encountered the native ChatGPT access gate.

All 44 game/Node tests and the built-Worker/D1 suite passed. The latter exercised signed OIDC fixture responses, PKCE, state, nonce, single-use callbacks, Site-user binding, unique Google subjects, unlinked solo and two linked humans, including restart. The dedicated Google Web client is pending. Real Google consent and a second live human seat remain unverified.

## Running record

| Gate | Evidence |
| --- | --- |
| Isolated deterministic engine | Tested contested arrivals, crossings, same-target reinforcements, ties, disconnected supply, costs, double submission, research order independence, victory and interrupted expeditions. |
| Information boundaries | Per-seat tests cover concealed garrisons, plans, research, unseen voyages and battle logs. Static serving uses a public file allowlist. |
| Timing and recovery | The server test restarts with a sealed plan, authenticates the returning seat, advances the deadline and rejects a stale season. |
| Starting position fairness | Rotation tests compare identical strategy outcomes on all six islands at each seat count. All 120 five-house seat permutations receive the flank allowance equally across player identities. These are parity checks, not a human win-rate estimate. |
| Full independent-seat matches | Two separate two-seat games each ended in season five, one by Three Lanterns and one by Grand Expedition. Three-, four-, five- and six-seat matches reached the season-12 council. Browser drivers clicked the same production controls as players. |
| Practice and shared timing | Solo practice completed through the UI. Closing a shared captain’s context after sealing and reopening it from saved profile storage restored its orders. The peer refreshed in the same season. |
| Accessibility and visuals | Inspected desktop and touch-sized gameplay. Checked keyboard province selection, handbook dismissal, zoom, mobile horizontal overflow and reduced-motion mode. PNGs are in `output/playwright`. |
| Sign-in boundary | openid-client processed locally signed identities, PKCE, state, nonce and signature checks. Tests cover sign-out, replayed callbacks, different accounts sharing an email, and a returning subject with a changed display name. |
| Live Google | Pending dedicated client credentials and target origin. Local issuer evidence covers application integration. Live consent and hosted HTTPS remain to be verified with the real Google client. |

## Regressions found during development

- Equal bot options once preferred low-numbered provinces across rotated maps. Choosing relative to each home harbour restored rotational parity.
- The first desktop layout could grow past the viewport and leave unused space under the order book. The board now fits the available desktop height.
- Full-map force counters were too small for opening moves on phones. Mobile matches now frame the home harbour and provide named destination controls.
- A rival sealing orders could redraw another captain’s open march editor. Readiness updates now leave the local editor and slider position intact.
- The initial victory assertion could match the words “Grand expedition” in a sealed order book while another seat was already on the final screen. It now waits for the final-screen control in every context before checking the verdict.
- The six-seat QA scenario added a rival beacon capture. Its original council expectation still assumed only market scoring. The expected winner now reflects the beacon’s two renown per season.

The tests use one Chromium browser with at most six simultaneous match contexts. The suite creates private temporary tables and removes its own temporary directories. The atlas uses inline SVG and local assets. Unchanged room revisions return an empty HTTP 204 response. Finished games stop polling.

## Initial Windows milestone

- All 14 engine, server, account and balance tests passed.
- The browser suite completed one practice and six multiplayer matches. It also signed in, signed out and reclaimed a sealed seat from a fresh profile in Google mode using a local test issuer.
- In the six-seat match, two players sent three companies each into the same highland. The chronicle recorded the tie and the defender held. A third captain sealed while the first adjusted a march, and the selected force size survived the readiness update.
- The desktop sample contained 1,079 SVG elements. Twelve selections took 23–33 ms through two animation frames on this PC. The browser recorded 59,642 encoded application asset bytes. Gameplay loaded its assets locally with zero external asset requests. These timings describe a local Chromium sample.
- The compiled Sites Worker was tested in workerd with a temporary D1 database. Five concurrent joins, six occupied seats, simultaneous submissions, duplicate seals, ten simultaneous deadline polls, a cold restart with a sealed plan, and a complete season-12 result were checked. Two independent Chromium clients also played through a shared season and refreshed a sealed seat through the Worker. Identity and Google links in this test were synthetic fixtures.

## Open-water and reconnect verification · December 1, 2026

- All 17 automated rules, topology, policy, account and Node server tests passed. The policy suite also checked rotated positions and reversed submissions on both charts. [Balance results and limits](BALANCE.md)
- The Node browser suite completed a practice voyage, four duels and one season-twelve match at each of three, four, five and six seats. Both disputed-roadstead scenarios used the ordinary order book. One captain recaptured a lost port and won by expedition. In a second game two attacking columns restored a cut supply line. The suite also exercised a refreshed peer, a restored closed context and a Google-mode sign-out and rejoin with the local issuer. No uncaught page errors were observed.
- Three independent browser profiles on Node, and then three on the local Sites Worker with D1, sealed separate private march and research orders. One captain went offline after sealing. Its peers resolved the season. On return, each client received its own visible garrisons, battle detail, voyage and research report. The absent seat's march applied once. In the next season a sealed phone closed offline, its peers advanced, and the reopened phone restored the same seat, garrison and missed muster report. Refreshing again did not replay the report.
- Before the fix, the phone's offline label was hidden and reopening after an unseen resolution produced an empty reveal. Both scenarios now pass on both runtimes. The bounded replay names the province and victor. The chronicle shows opposing strengths and visible survivor counts. Reduced motion keeps the static route and battle marker. Keyboard checks follow a march from source selection through destination, force slider and sealing.
- Desktop and touch screenshots were inspected. A 1,082-element atlas loaded locally, with 67,641 encoded application asset bytes in the desktop browser sample. Twelve selections took approximately 17–33 ms through two animation frames on this PC. The 390-pixel touch viewport had no page-width overflow. These checks used Chromium touch emulation.
- The compiled Sites entry passed the D1 contention, deadline, restart, six-seat and two-browser integration suite. Hosted identity and consent still require a supported Sites integration, dedicated Google client and authorized hosted environment. Human group balance and physical handset testing remain open.

## Adaptive strategy and supply feedback · December 1, 2026

- Repeated the same opponent configurations with seven different focal captains at two, four and six seats. Used a separate seed block after freezing the policies. The comparisons isolate capital reserves, visible port interdiction and a one-coin first-beacon reward. The reward trial stayed in the offline harness. [Methods, measurements and decision](BALANCE.md#six-seat-strategy-audit)
- Added deterministic replay and rotation checks for the new planners. The supply regression covers a held market becoming isolated, losing a company and then regaining supply. Only its owner receives the supply dispatch, even when a rival can see the garrison.
- The browser flank scenario revealed another case. An army can capture a province on the very tide its supply line is lost. Its owner now receives an arrival-without-supply report in addition to the captured-province dispatch. The inspector names possible single-province repairs, marks them in copper on the chart, and explains the garrison floor and unavailable actions. The next season verifies restored supply and the returning order controls.
- Actual capture review exposed an inherited sidebar height on the new note. The focused browser check now measures its height and page width at desktop and phone sizes. Use `npm.cmd run test:browser -- --supply` to replay this match through the season-twelve verdict. Set `$env:CROWNREACH_CAPTURE_SUPPLY='1'` to refresh the supply screenshot.
- Production identity remains covered by the account and Worker tests. No live Google credentials or hosted environment were used.

## Mercantile exchange verification · December 1, 2026

- The shared deterministic engine covers finite loads, price movement after buying and unloading, first-lot rotation, empty sailings, grants of local supply, one-ship order limits, combined affordability, forecast delays, safe diversion, specialty effects and old saves. A factor’s guaranteed bid is fixed at booking before opponents' simultaneous purchases.
- The compiled Sites integration restarts the isolate with paid cargo still on board. The next tide settles one receipt and repeated reads preserve the credited balance. Hosted authorization still requires Site identity and a verified provider link.
- On Node and local Sites, separate desktop and touch-sized browser profiles compare a forecast squall with the sheltered route. The buyer loads two lots, the other captain commissions a pilot and establishes a cooperage. The buyer diverts, sails three legs and closes the page before settlement. Reopening restores one sale and the exact wallet. The captains then bid on the same remaining lot. One loads it and the other pays zero. Private cargo and receipts are checked on both clients.
- Six isolated browser profiles equipped all three ship commissions and both shore concessions in different combinations. Five ships sailed to the sixth captain's quay. All six observed the five other ships alongside, bid simultaneously for four available lots and cleared exactly four. They sailed to delivery and reached the season-twelve council. Reproduce with `npm.cmd run test:merchants`.
- All 25 rules, account, server and strategy tests passed. The full-match browser regression completed practice, all three victory paths and each supported player count. The freight browser checks also exercised keyboard selection of a charted haven, animated movement on a completed leg, and a static ship position on the next leg under reduced motion.
- [Freight rules, comparison results and scope](TRADE.md). Regenerate the two representative captures with `$env:CROWNREACH_CAPTURE_FREIGHT='1'` and `npm.cmd run test:freight`. Chromium exercises phone dimensions and reduced motion. Physical handsets and live hosted accounts remain unverified.

## Merchant playthrough and receipts

- The original desktop booking showed paid and estimated sale. The original phone receipt showed payment and proceeds, with no saved opening estimate. Wren did trade in the baseline game, but chose a fixed opposite-port export on a three-season schedule. The original captures remain in the evidence list below.
- In the captured practice match, the desktop atlas offered two real routes for two cedar. The passage showed a forecast squall, two coin handling and **+2 net in season three**. The sheltered relay showed **+4 in season four**. The player took the passage. At Sunport the bid rose from four to five. The 360-pixel touch view showed four paid, eight received after handling, **+4 realized** and the **+2 booked** estimate.
- The player used the first sale to commission a deep hold and queue banking in the same order book. A later three-lot shipment earned nine net. Wren completed three independently chosen deliveries and earned sixteen freight coin net. The third house won Three Lanterns. The verdict ledger distinguished two settled player loads from a third still aboard.
- `npm.cmd run test:merchant-practice` opens the actual UI at 1440 and 360 pixels and plays to the verdict. It checks keyboard disclosure and commissioning, focus transfers between atlas and controls, bidding estimates and the final private ledger. Set `$env:CROWNREACH_CAPTURE_ONBOARDING='1'` to regenerate the two captures. Practice draws a new table, so routes, prices and victor may vary.
- `npm.cmd run test:reconnect` exercises offline settlement, refresh, both motion settings, replay and unrelated readiness polling on Node and the local Sites Worker. The test keeps the actual atlas DOM node and an open price disclosure across another captain's seal. Private receipts and cash are checked after a cold rejoin. `npm.cmd run test:sites` separately restarts the Worker with a paid ship underway.
- `npm.cmd run test:merchants` plays six isolated browser seats to the final council, including six simultaneous bids against five available lots in this run (stock varies with table position). The price-flow test reconciles each good’s opening and closing inventory. A partial fill retains the estimate for the captain’s original request. The old-save regression settles cargo that predates saved quotes while preserving its previous receipt.
- The full regression passed all 27 engine, strategy, authentication and server tests. Automated browser tables completed all three victories, practice and all supported counts from two to six. Four Node/Worker reconnect scenarios and the D1 restart scenario passed. The desktop chart sample recorded 106,767 local resource bytes, zero external requests and 18–50 ms from selection to two rendered frames in this run.
- For the 24-seed matched commission comparisons and their limits, see [the timing experiment](TRADE.md#commission-timing-experiment).

## Regional weather regression

- Run `npm.cmd run test:weather` to book a two-leg coastal wind run in two independent browser profiles, inspect another buyer, switch forecast seasons by keyboard, toggle fronts and reconnect to the settled receipt. The phone view uses a 360 × 800 viewport and reduced motion. Set `$env:CROWNREACH_CAPTURE_WEATHER='1'` to refresh the two real captures. Room rotation can change their geography.
- In the captured booking, Sunport → Hearth Quay → Briar Quay by coast arrived in season four. The open passage arrived in season five. Both modes estimated break-even on the two indigo lots. The same booking screen offered Hearth Quay at **+6 net in season four**. The captain chose the wind run and received the projected four coin at Briar Quay. The phone capture shows the current rainbank at Kingsport releasing two cedar while its indigo road is closed.
- The deterministic tests compare identical wallets, stock and squalls under different rain/wind positions. They check both directions at all six ports, a saved single-leg voyage, real clearing prices under two alternative bookings, public inventory, private receipts and a restored wind run. The Node restart test reads a merchant save without the version field and preserves its ordinary production.
- The D1 integration restarts the Worker with two lots aboard before the coast accelerates. The restored version, public stocks and private cargo agree. Six concurrent seals then record the actual intermediate haven, one delivery, one credit and one ledger entry. Node and local Worker offline/reconnect scenarios retain fog and private manifests.
- All 31 engine, strategy, authentication and server tests passed. The final two-profile run settled two indigo lots via Evensong in one tide. The private receipt named that intermediate haven after refresh. The touch-enabled, reduced-motion profile changed forecast seasons by tap and had no animated wind trace.
- Six browser captains equipped every build, contested ten lots at one quay, delivered them and reached council. Practice completed with a merchant opponent winning a Grand Expedition. The separate no-freight victory regression exercises Three Lanterns, Grand Expedition and Council of Renown. [Matched decision counts and remaining balance questions](BALANCE.md#regional-weather-pressure)

## Chart preset verification

- Run `npm.cmd run test:charts` for two independent browser profiles playing one match per chart. The host selects the chart; the guest refreshes the lobby and sees the same preview. After the first seal the host refreshes again and regains the correct chart and ship.
- On both maps the host split the opening between a march to its roadstead and booking two lots. On Lantern Sea it crossed to the far roadstead. On the Straits it crossed to the beacon two islands clockwise. The opponent reached that landing from its home coast with four companies against three. The private battle report named the opposing captain as the captor; the merchant still delivered the freight. Both tables finished at council. A touch-enabled practice profile selected the Straits, refreshed and played to a verdict.
- Node reopened an alternate practice snapshot after restart alongside an older unmarked Lantern table. Local D1 persisted the host’s selection through six concurrent seats, a loaded-ship Worker restart, wind-assisted delivery and the final council. Active chart changes and nonhost lobby changes are rejected. A client without the Straits capability receives a reload message; its seat ticket and sealed orders survive.
- `npm.cmd run test:merchants -- --straits` finished a six-profile Straits market. All six builds met at one haven, bid together for seven available lots, settled the cargo and reached council. All 33 engine, strategy, account and server checks passed, along with the four Node/Worker reconnect scenarios and the compiled D1 integration.
- The chart tests verify legal landings, fog, supply, direct and sheltered buyers, weather on both bearings, versioned old charts and equal military neighbourhoods under all six rotations. For matched outcomes and the merchant seat-bias check, see [the chart comparison](BALANCE.md#chart-comparison). Set `$env:CROWNREACH_CAPTURE_CHART='1'` with `npm.cmd run test:charts` to capture the preview.

## Six-seat chart choice and browser coverage

- Starting from `cad5bfc`, the six-seat audit ran 1,536 complete engine matches. It paired physical home rotations and decision seeds, reversed seat indices, shifted weather, rotated goods and tested equal buyer distances. The new guidance recommends Needle Straits for even six-captain trade openings. See [the harbour results](BALANCE.md#six-captain-starting-harbours) for the candidate's remaining spread, military controls and mixed-table outcomes.
- Installed Microsoft Edge 158.0.4370.45 ran `npm.cmd run test:merchant-practice` against the normal Node server. From **Practice voyage**, the beginner chose **First export**, compared both courses, shipped two Indigo, and earned the quoted six coins at delivery. The same practice game continued at 360 × 800 through a ship commission, a second sale and a rival's Grand Expedition. Both the captain and a practice rival delivered actual cargo.
- `npm.cmd run test:charts` uses two independent browser profiles per hosted match. It checks host keyboard selection, refreshed guest guidance, the guest's read-only choice, a host refresh in season two, and a contested landing plus a settled cargo on each chart. Both tables reached the twelve-season Council in Edge 158.0.4370.45 and Chrome 158.0.8127.37. Neither run reported an uncaught page error. A separate touch-sized Straits practice seat refreshed and played to its verdict. To repeat under installed Edge in PowerShell, set `$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'` before the commands.
- All 33 local engine, authentication and server regression tests passed. The local Sites build validated its Worker entry point and bundled the revised chart text. Browser matches in this pass used Node.
- Microsoft Edge and Google Chrome on this PC use Chromium. No runnable Firefox or Playwright WebKit browser was found in the installed browser locations or Playwright cache. Gecko, WebKit, real iOS touch and six independent human decisions remain unverified. When those browsers or devices are available, repeat chart selection, a guest refresh and a first-market sale through the final receipt.

## First session in a fresh profile

At `d57ee02`, a new captain saw the two-order allowance, March and the first-export link in the opening practice panel. The victory criteria were in the handbook. Houses showed progress without explaining how the council picks its winner. Removing a queued march emptied the book but left its plotted route on the atlas.

- `npm.cmd run test:first-watch` opens a fresh Chrome profile at 360 × 800 with reduced motion. The optional **How to win** link opens the house charter, which explains all three paths alongside the captain’s progress. Enter opens it and Tab reaches **Return to orders**. The captain can also go directly to March or Market. Opening the charter issues no orders.
- The browser tried a disconnected destination and saw the neighbour prompt. It queued a legal march, removed it by keyboard and verified the route disappeared, both slots reopened and focus returned to March. It then queued four companies to a different destination and discovered Banking. Both orders survived a refresh. Sealing took the table to season two. The battle report named the captor, and the charter showed one discovery and a supplied roadstead.
- In a separate fresh practice game, the captain opened Market from the first-season prompt and shipped two Indigo. The receipt matched the quoted six-coin net. The game continued to a rival’s Three Lanterns victory. Both hosted chart matches finished at council after a booking, a contested landing and a round-two refresh. All 33 engine and server regressions passed. The local Sites Worker passed its D1 concurrency, restart, deadline and desktop check.
- For the human session, give a first-time captain an untouched profile. Before explaining the game, ask what would win it, how many orders they can give and how they would change one. Record the first control they choose and any prompt they need. Human discoverability, a physical phone and independent Gecko and WebKit runs remain open.

## Release candidate on local Windows

Run `npm.cmd run test:session` with the local development dependencies installed. It starts the normal loopback Node server with temporary rooms and six independent browser profiles. The six captains equip their ships, meet at a common port, compete for finite stock, deliver the cargo and reach the season-12 council on Needle Straits. For the Edge run in PowerShell, set `$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'` before the command. The two browser runs below were sequential.

| Browser and measured seat | Fresh navigation to usable chart table | Reload to usable season-one orders | Open Orders | Select a province | Open Market |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chrome 158.0.8127.37, desktop | 169 ms | 51 ms | 21 / 31 ms | 27 / 27 ms | 27 / 27 ms |
| Chrome, 360 × 800 and 4× CPU slowdown | 397 ms | 206 ms | 63 / 73 ms | 55 / 63 ms | 72 / 80 ms |
| Edge 158.0.4370.45, desktop | 142 ms | 50 ms | 22 / 30 ms | 27 / 28 ms | 27 / 28 ms |
| Edge, 360 × 800 and 4× CPU slowdown | 405 ms | 216 ms | 56 / 76 ms | 52 / 77 ms | 68 / 78 ms |

The first two columns are single navigation samples per seat. The last three show median / slowest over twelve real keyboard inputs, one per season. The test measures from the browser input event through the second animation-frame callback. This includes a frame boundary and rendering opportunity. It does not measure physical input or display latency. The desktop seat was 1440 × 900 with motion enabled. Only the phone-width renderer was throttled, with touch and reduced motion enabled. Browser and server ran on the same PC.

From initiating the six seal clicks to every profile displaying the next season or verdict, median / slowest was 1.89 / 2.49 seconds in Chrome and 1.89 / 2.40 seconds in Edge. These times include browser automation, server resolution and polling by the other five clients. Chrome's last three seasons took 1.90, 1.89 and 2.39 seconds. Edge's took 1.38, 1.38 and 1.89 seconds.

At seasons 1, 6 and 11, the test watched the open Market for 3.25 seconds per measured seat. Each sample saw two or three state polls, no atlas replacements and at most one in-flight state request per measured seat throughout the match. The live board held 1,151–1,158 elements depending on cargo and weather. The browser’s animation list for the atlas settled from three entries to one in each desktop sample. The reduced-motion seat had zero. These measurements cover twelve seasons of visible work and leave longer-term heap retention unmeasured.

A third match used `npm.cmd run test:session -- --paced` on the fixed build. Six Chrome seats played for **4 minutes 30 seconds**, including 20 seconds of planning each season. Desktop Market opening took 27 ms median / 28 ms maximum. The throttled phone took 73 / 94 ms. Across all twelve planning windows the desktop made 15–20 polls per window and the phone made 9–12. Both preserved the atlas node every time, with peak concurrency of one state request. The desktop animation count settled to one and the phone count to zero every season. The last three six-seat resolutions took 1.96, 1.91 and 1.90 seconds. The final ledger reconciled ten contested lots with the captains’ actual receipts.

### Connection loss and the season deadline

Run `npm.cmd run test:intermittent` for a fresh host and guest on the local Node server. One guest uses a temporary native Chromium profile so that switching to a sibling tab produces a genuine hidden document. In the baseline run there were zero new state requests during 4.26 seconds of confirmed background visibility. The next request began 4 ms after the restore check. An already-started request can finish after hiding.

The test forwards a real Banking order to the server, receives the successful response in the browser network interceptor, and drops that acknowledgement before the page receives it. The host resolves the season. On reconnect, the same guest has Banking once and five coins. A second cut happens before a drafted market order can reach the server. The test waits out the normal 100-second deadline. The guest returns to season three with nine coins, an empty book and no market.

On the baseline build the second return had an empty chronicle entry and no notice explaining the missing order. The room now identifies human seats whose books it passed at expiry. The resolver records a private deadline entry for each of those seats. The browser check reads the entry through Chronicle and checks that the host who sealed an empty book does not see it. In the fixed build, the foreground guest sent two polls in 1.99 seconds, sent zero during the next 4.27 seconds hidden, and started its next request 4 ms after the restore check. All 33 engine and server regressions passed, along with the local Worker/D1 test and all four Node/Worker browser reconnect scenarios.

**Readiness verdict.** This build is a local playtest candidate. Run `npm.cmd start` from the project directory and open `http://127.0.0.1:4173`. Six-human usability, a physical phone, Firefox and WebKit remain external playtest gates. Hosted Sites latency and live Google identity require separate verification. All performance figures above came from loopback.

## Harbour miniatures and voyage replay at `31ff894`

At `d90c50a` the atlas, ships, terrain and landmarks were SVG illustrations. CSS and SVG motion paths supplied the animation. At `31ff894` the harbour warehouses, stone quay and octagonal beacon gained original XYZ geometry, lit faces and a fixed orthographic projection. The client projects them into reusable SVG paths once at load. At that revision, the cutter, roadstead, mountains, waves, rain and pennants were vector engravings. The shared drawing uses the same light direction at both chart scales.

Run `node tests/browser.mjs --art-pair` from the checkout with the local dependencies installed. The test opens Practice on the normal Node entry point, orders a march and a two-lot coastal shipment, and seals two seasons. For each comparison it reopens the same saved table and seat with identical viewport and motion settings. Only the four frontend artwork, interaction and style files are served from Git for the before view. Both views use the real server, captured roadstead, private ship register and clearing price. To also produce the replay, set `$env:CROWNREACH_FFMPEG` to an existing FFmpeg executable with MJPEG decoding and VP8 encoding. The 3.70-second capture uses browser compositor frames at 960 × 600, encoded at 20 fps.

| Moment | Desktop, 1440 × 900 | Touch and reduced motion, 360 × 800 |
| --- | --- | --- |
| Roadstead captured, season two | [Before](output/playwright/art-battle-desktop-before.png) · [After](output/playwright/art-battle-desktop-after.png) | [Before](output/playwright/art-battle-phone-before.png) · [After](output/playwright/art-battle-phone-after.png) |
| Two lots delivered, season three | [Before](output/playwright/art-delivery-desktop-before.png) · [After](output/playwright/art-delivery-desktop-after.png) | [Before](output/playwright/art-delivery-phone-before.png) · [After](output/playwright/art-delivery-phone-after.png) |

[Freight replay and zoom](output/playwright/art-freight-replay.webm) · [Phone close-up at the berth](output/playwright/art-phone-berth.png)

The freight wake follows the resolved leg from berth to berth, including any recorded intermediate haven. The stamp appears as the ship docks. A land march uses chevrons and a sea crossing uses a sail. The verdict flag follows arrival. Season changes briefly ink the heading. Forecast arrows and rain hatching draw when the forecast season changes. Reopening Market or changing course leaves the same forecast still. The tactical display uses the seat’s projected movements and battles. The Market uses its private shipping register, public weather and permitted sightings. Decorative chart ships disappear in Market.

The paired browser check verifies the captured site, landing stamp timing, settled quantity, reduced-motion route, absence of motion paths on the reduced-motion phone, quay keyboard focus, touch zoom and full-width fit. Switching tabs during a freight replay clears the old dispatch and returns to a settled chart. Desktop and phone screenshots were also inspected for visible relief, marker silhouettes, route contrast and legible labels.

All 33 engine and server regressions passed. The build produced the Sites Worker, and its local D1 integration check passed. The four Node and local Worker browser cases covered three-profile cold rejoin, private cargo and exactly-once settlement. A freight assertion now reconciles the landed two lots, closing stock and the bid printed on the destination quay. Two valid auctions can return to the same price band. The weather scenario sailed two connected legs via the forecast haven. The first-voyage keyboard scenario recovered an invalid march, restored two orders after refresh and verified their results.

### Six-seat performance comparison

Both installed browsers completed a twelve-season Needle Straits match through council. Figures are milliseconds from the earlier `d90c50a` run to the final art pass. Each interaction value is the median of twelve keyboard inputs; each navigation value is a single observation per browser and size. Phone width uses 4× CPU slowdown and reduced motion. Server and clients ran on the same PC.

| Browser / seat | Initial chart table | Reload to orders | Select province | Open Market |
| --- | ---: | ---: | ---: | ---: |
| Chrome 158 desktop | 169 → 185 | 51 → 51 | 27 → 27 | 27 → 27 |
| Chrome 158 phone width | 397 → 487 | 206 → 266 | 55 → 66 | 72 → 82 |
| Edge 158 desktop | 142 → 113 | 50 → 50 | 27 → 27 | 27 → 27 |
| Edge 158 phone width | 405 → 439 | 216 → 284 | 52 → 62 | 68 → 79 |

An initial version rebuilt all fixed engraving nodes on each selection. Reusing the fixed definitions brought median phone province selection from 75 to 66 ms in Chrome and 69 to 62 ms in Edge in successive runs. The finished art still costs about 10–11 ms per phone-width selection or Market opening against the original atlas. Fixed geometry now lives outside the replaced chart. The measured dynamic Market subtree held 569–576 elements. This count excludes the shared library and browser-generated instances.

At seasons 1, 6 and 11 idle polling produced zero atlas replacements, with at most one state request in flight per measured profile. Both desktops settled to one atlas animation and both reduced-motion seats had zero. Median time from six seals to all six profiles displaying the outcome was 1.39 seconds in Chrome and 1.89 in Edge (previously 1.89 in each). The slowest seasons were 2.39 and 2.41 seconds respectively. Poll timing accounts for part of the variation. No physical phone, GPU frame-time trace, Firefox, WebKit or hosted network measurement was available in this comparison.

## Playable hex board

Each raised hex maps to the existing province ID. The axial layout has exactly five shared edges per island. Two ships can still cross on the existing chart-specific sea lanes. Selecting a tile lights the neighbours supplied by the same graph the resolver uses. Screen readers announce its address, name and visible garrison. Named quays are the selectable targets in Market. The sea texture, reefs and bathymetric contours carry no movement rules. Saved rooms keep their original chart, terrain roles and turn state.

The harbour, lighthouse and company counters are solids with lit faces, projected once through a fixed orthographic camera. The cutter uses projected hull rings, deck, spars and faceted sail cloth. Hex tops, bevels, cast shadows, shorelines, field terraces, contours and alpine engravings are SVG. One set of shared symbols paints the board at both zoom levels. The ship follows the recorded voyage and the marching company precedes the battle pennant. A static sailed track and immediate verdict remain available with reduced motion.

To reproduce the paired comparison, run `node tests/browser.mjs --tile-pair`. The before client loads the HTML, artwork, map, scripts and CSS from `31ff894`; the after client loads the working tree. Both clients reopen one practice seat on the same server with the same resolved orders. The captures show season two after a march and booking, plus the arrival the following season. Set `CROWNREACH_FFMPEG` to a local MJPEG/VP8-capable FFmpeg to record a replay. This pass captured 3.70 seconds at 960 × 600. The compositor delivered 202 changed frames with a median interval of 17 ms, a 95th percentile of 30 ms and a maximum of 32 ms, including the zoom and still periods. The saved file resamples that stream at 20 fps.

| Inspector | Desktop, 1440 × 900 | Touch, 360 × 800 and reduced motion |
| --- | --- | --- |
| Orders | [Before](output/playwright/tile-planning-desktop-before.png) · [After](output/playwright/tile-planning-desktop-after.png) | [Before](output/playwright/tile-planning-phone-before.png) · [After](output/playwright/tile-planning-phone-after.png) |
| Market | [Before](output/playwright/tile-market-desktop-before.png) · [After](output/playwright/tile-market-desktop-after.png) | [Before](output/playwright/tile-market-phone-before.png) · [After](output/playwright/tile-market-phone-after.png) |

[Docked cutter at phone zoom](output/playwright/tile-phone-berth.png) · [Real sailing replay](output/playwright/tile-freight-replay.webm)

In those paired captures the Orders inspector went from 59 to 43 words at both widths. Market went from 148 to 105 on desktop and 152 to 109 on the phone. These counts use the full inspector's rendered inner text with optional details closed, including content below the fold. The house crest, treasury, seasonal income, renown and orders now have named brass stamps. Resource popovers open on tap or Enter and preserve focus on dismissal. The quote breakdown, last dispatch and field guide preserve the longer explanations.

The hex regression exhaustively compares axial adjacency, highlighted tile IDs and chart passages for all 24 origins on Lantern Sea, Needle Straits and a legacy coastal save. It checks that an entirely fogged view contains no force numerals or company pieces. `node tests/browser.mjs --first-watch --software-board` ran the normal practice entry point in Chrome with GPU acceleration and WebGL disabled. In two runs the selected tile measured 100 × 106 and 103 × 112 CSS pixels on the 360-wide viewport. The paired phone check also verified a 44 × 44 CSS-pixel minimum for a Market quay on the full-board overview and hit-tested its outer corner. The captain recovered an invalid order, refreshed a revised book, resolved the march and saw the roadstead capture.

All 34 engine, server and board regressions passed. The full Edge browser suite completed practice, the Grand Expedition and Three Lanterns duel victories, and three- through six-seat councils. It also restored a sealed seat through a simulated identity provider. The Node and local Sites Worker each passed both the private freight/reconnect and three-profile offline-resolution tests. The returning client received the correct visible forces, voyages, chronicle and single receipt. The local Worker build and durable D1 restart/concurrent-seal test passed. The normal Chrome and Edge runs cover Chromium rendering. Six human captains, physical phones and non-Chromium engines remain separate checks.

### Performance of the tile board

Same local PC, browser versions and twelve-season six-seat harness as the `31ff894` comparison above. The table gives median input-to-second-animation-frame time across twelve actions per measured seat, in milliseconds. The final column is one cold navigation sample.

| Browser and viewport | Select tile, previous → current | Open Market, previous → current | Initial chart table, previous → current |
| --- | ---: | ---: | ---: |
| Chrome desktop | 27 → 26 | 27 → 27 | 185 → 186 |
| Chrome 360px, 4× CPU, reduced motion | 66 → 63 | 82 → 77 | 487 → 445 |
| Edge desktop | 27 → 27 | 27 → 27 | 113 → 192 |
| Edge 360px, 4× CPU, reduced motion | 62 → 61 | 79 → 70 | 439 → 451 |

The slowest sampled tile selection / Market opening was 27 / 28 ms on Chrome desktop, 88 / 91 ms on throttled Chrome, 28 / 27 ms on Edge desktop and 76 / 85 ms on throttled Edge. All seats reached council, competing for seven lots in Chrome and ten in Edge. Six seals to all seats displaying the next season took a median of 1.38 seconds in Chrome and 1.88 seconds in Edge, with maxima of 1.90 and 2.39 seconds. Idle polls at seasons 1, 6 and 11 preserved the board, with at most one state request in flight per measured seat. The reduced-motion atlas had zero active animations in these samples. Cold startup varied more than selection and remains a single-sample observation. These session timings precede the final keyboard tooltip and six enlarged transparent quay hit surfaces. The final paired browser run exercised those controls.

## Six-human table and physical phone gate

Allow 30–45 minutes and record one line per decision. One observer can also captain a seat. On the Windows PC, start `npm.cmd start`, open `http://127.0.0.1:4173`, choose **Host a table**, and have five independent profiles select **Join** with the code. For a separate physical phone, use an approved device-accessible authenticated test origin. All six captains must open that same origin and use separate accounts. A phone’s loopback address points at the phone. Hosted identity and device access must be ready before running that version.

1. Give one new captain no instruction beyond “Make your first profitable delivery.” Record the time to find Market and book. Before sealing, ask what the cargo is for, who consumes it, and the expected net and arrival on each course. Note which prompts required help.
2. Send two houses to one quay, then bid for more of one good than its available stock. A third house tracks that port’s bulletin. Compare fills, opening estimates and delivered margins. Ask which changes each captain can explain.
3. Give one pilot, one deep hold and one factor to volunteers who choose those paths. Others may ignore shipping or wait to specialize. On a forecast storm, record the choice to wait, divert or cross and the competing house order they gave up. Play to a crown or the season-twelve council.
4. After a captain seals once, have them close and reopen the browser after the others advance. Compare seat, private ledger and cash. On a physical phone use the **Cargo controls** and **Locate destination on atlas** shortcuts; repeat one voyage with the device’s reduced-motion setting. Have a keyboard player select a destination, open the price bulletin and commission a ship.
5. Record winner and path, commission timing, completed and stranded loads, total freight net, one meaningful diversion, unreadable labels or missed turns, and whether a losing merchant could identify a better use of one order. Keep results by device and note any moderator help.

This is a future moderated playtest. The local Chromium checks use independent profiles, phone-sized viewports, emulated touch and automated input.

## Evidence to inspect

- [Season-two charter after a roadstead capture and first discovery](output/playwright/18-captains-charter.png)

- [Needle Straits lobby with the Brinecourt–Stormglass crossing marked](output/playwright/17-needle-straits.png)

- [Chart table](output/playwright/01-chart-table.png)
- [Desktop planning](output/playwright/02-orders.png)
- [Expedition victory](output/playwright/03-expedition.png)
- [Mobile order book](output/playwright/04-mobile.png)
- [Six-house match](output/playwright/05-six-houses.png)
- [Contested highlands and chronicle](output/playwright/06-contested-highlands.png)
- [Desktop tide dispatch and open-water chart](output/playwright/07-tide-dispatch.png)
- [Touch-sized reduced-motion dispatch](output/playwright/08-mobile-dispatch.png)
- [Recapturing the expedition port](output/playwright/09-roadstead-recovery.png)
- [Cut-off highlands and possible supply repairs](output/playwright/10-cut-supply.png)
- [Regional bids and a forecast squall](output/playwright/11-merchant-sea.png)
- [Mobile delivery receipt after reconnecting](output/playwright/12-freight-receipt.png)
- [Desktop booking with the two courses and their forecast margins](output/playwright/13-first-booking.png)
- [Phone-sized settlement with the original quote and clearing price](output/playwright/14-practice-settlement.png)
- [The following wind, forecast delivery and alternate buyer](output/playwright/15-following-wind.png)
- [Current rainbank and coastal run at 360 × 800](output/playwright/16-phone-almanac.png)

## First local table — two independent captains

`npm.cmd run world:playtest:check -- --capture` passed in real Chrome over ten wall-clock minutes. Both profiles entered through the game landing and saw the four regions at first entry. The keyboard crown gained its selected holding on tide 8. The 390 px touch merchant loaded the well-and-barge route, closed its profile and returned to its own tide-11 sale. At the tide-12 warning both saw the same terms and independently chose salt and the public hawser. The ferry opened on tide 16 and the second salt voyage settled for 5 credits on tide 16. The clock reached tide 20. A new launch reset the trial and preserved the regular-world control cookie. Ctrl+C released the actual launcher's loopback port.

The disposable launcher passed cookie/storage isolation and rack checks. First-entry phone capture: `outputs/first-local-table/first-visit-phone.png`. Human choice and physical-phone touch remain unmeasured. See [the two-player facilitator sheet](world/LOCAL-PLAYTEST.md).

## Public v6 — four-region solo practice

The production Worker was built from native Sites source `92af7b6d`. Its D1 suite passed the existing multiplayer seat, concurrency, deadline and restart checks. A fresh 390 px, reduced-motion Chrome profile entered from the public homepage, founded Tern Passage and filed an expansion. After closing Chrome and reopening, the same profile retained its charter. Tide 5 settled the tide-4 order once and the map announced “Alder Weald secured · tide 5.” The browser recorded zero JavaScript errors, zero game mutations over HTTP and one platform edge check. No Google user identity was needed for device practice. The signed-out live session reported Google available and multiplayer eligibility false. Real Google consent and a second human account were not retested.

Mobile gameplay proof: `outputs/site-v6/returned-solo-charter.png`. Immediately after publication the new landing and game path briefly returned different versions; subsequent requests to the landing, practice, 3D renderer and session endpoint all returned 200, and the complete browser run passed. The isolated preview and 94 world checks remain separate from the public rollout. Physical phone and first-human feedback remain open.

The main checkout now builds its browser practice and shared-world transports from one gameplay source tree. The normal Node landing recovered the same solo holding after a full Chrome restart. A separate 390 px shared-world merchant filed a well-and-barge order through the regular server, which acknowledged `regional-load` at tide 7. The browser-only label stayed hidden in that shared game. The local first-visit view includes the four region labels and charter chooser from the two-player rehearsal.

## White Reach catch shares — local

A real catch financed a Cairnwick contract. At tide 10 the cutter could deliver on 14 for two credits. Waiting until tide 12 made the provisioned sled the earliest passage; it arrived on 15 for three. Both fares included one fishery credit. Desktop Chrome, 390 px touch, keyboard, reduced motion and the no-WebGL ledger agreed. The fixture advanced cutoffs locally, including in the 4.6 s playable capture. Initial stock, fishing, filing, movement and payment used normal rules. `node world/pitch-service-browser.mjs --runners --film` reproduces the clip. Use `--phone` for the reduced-motion fallback check and `--before` for a legacy-rate comparison. Files are under `outputs/pitch-service/`.

The world suite includes no double payout on cold return, two funded rival berths, legacy fares, finite catch income and a late captain challenging the coastal landlord. Read [the ten-campaign comparison](world/COMPETITION.md#pitch-for-a-working-fishery) for margin, routes and late-entry limits. Hosted v6 and its saved games were outside this pass.

## Shared-world D1 release gate

`npm.cmd run world:preview:isolation` exercises two built Workers on synthetic D1 storage. A saved two-seat Great Soundings game uses the v6 migrations, a historical Google binding and a private filed order. A separate four-region charter has a filed barge order. Pointing the preview at the multiplayer schema, or at a combined world/room schema, denies all seven tested account and chart requests with 503. Initialization, local migration, clock advance, export and restore also refuse. Fixture table contents and schema fingerprints stay equal. After a cold multiplayer restart, both seats reopen and only the filing captain sees the banking order.

The independent `world:preview:rehearse` passed again. A browser closed with a salt filing on tide 4. Overlapping local callbacks applied three missed tides and zero duplicates. Replaying the paid snapshot advanced zero tides, leaving one salt delivery, five credits and eight journal rows. The five pre-existing private-preview regression cases also cover cookie-era migration and bounded D1 catch-up. [Hosted admission and validation steps](world/preview/README.md#outstanding-hosted-validation).

## Returning to a contested holding

Run `npm.cmd run world:play:return` on Windows and repeat with `npm.cmd run world:play:return -- --one-tide`. Each run starts its own loopback server, two Chrome profiles and a disposable SQLite world. Glasswake earns a berth and lands at Marsh Fell on tide 11. Willow Hands earns the next berth and files a three-crew landing. Both profiles, Chrome and the server close. After a cold reopen Willow's filing survives and takes the holding at tide 15.

At baseline 38cc744, Glasswake's private log recorded the loss but the 390 × 844 chart opened at Hearth Quay. The revised chart centers on Marsh Fell with a struck pennant and an action grounded in current offers. Through touch and keyboard Glasswake opens its salt ticket, chooses the barge, loads on tide 16 and earns five credits on tide 19. The rival's entire state response stays equal across the private filing. The one-tide variant first returns on tide 14, sees the cut towline while the hill is still owned, acknowledges the report, and closes again before losing the holding. The subsequent visit preserves this one-tide loss. The no-WebGL logbook names the same tile. Both browser profiles request reduced motion. The test checks the recovery control's touch size, desk focus and JavaScript errors.

The matched mobile images are `outputs/lost-harbour/before.png` and `outputs/lost-harbour/after.png`. Capture uses the game server and real orders with accelerated local cutoffs. Human comprehension, physical touch, hosted Google identity and unattended hosted timing remain separate checks.

Checkpoint regressions passed all 99 world tests and all five private D1 preview tests. The separate local restore rehearsal recovered a charter with a signed fixture identity and paid one delivery across overlapping callbacks. The browser-only solo regression restored Tern Passage with zero mutating server requests. Both Worker bundles built locally. [Conditions for hosted validation](world/preview/README.md#outstanding-hosted-validation).

## Reedbank riverside settlement

Run `npm.cmd run world:play:reedbank -- --idle` followed by `npm.cmd run world:play:reedbank`. Each command runs on loopback with disposable SQLite, an accelerated tide clock and two isolated Chrome profiles. The game accepts the same charter, loading and berth orders as the normal local chart. Both profiles and the server close and reopen before arrival, then again after payment.

| Same tide 14 | Paid salt arrivals | Shared buildings | Salt racks | Late captain's payment |
| --- | ---: | --- | ---: | ---: |
| Elapsed time and local shore salt | 0 | Original landing | 4 | 0 |
| Two paid consignments | 2 | Towpath, cooperage and market beside the original landing | 5 | 5 credits |

Willow Hands shipped the first load and held the fishery berth at tide 10. Glasswake founded a merchant charter that tide, loaded at the other pan and sold by barge at tide 14. Willow's entire chart response was identical across the private filing. Both captains saw the same completed market after restart. Repeating tide 14 preserved the buyer's ledger, receipt and balance. The deterministic suite also sold into the fifth rack for one credit from the buyer's purse, and refused full-yard and unfunded sales. Public works cap at two improvements. Traffic and wealth can still concentrate at Galehaven.

The D1 restore rehearsal separately observed one cooperage and one five-credit sale. Overlapping callbacks applied three missed tides and zero duplicates. Two replays after restoring the paid snapshot applied zero tides. A snapshot with an impossible third improvement was rejected. The 56-tide seed-143 competition pair also passed in both arrival orders. The late trader earned 21 or 22 gross credits and held three supplied parcels in either rotation. This single seed does not establish long-campaign balance.

At 1100 × 740, the close-view samples stayed near the chart's 30 draws/second budget at both stages, and resting reduced-motion samples drew zero frames. These are 1.2-second local headless Chrome samples. The 390 × 844 profile used the strategic Pearl Narrows mark to open the settlement by keyboard. After losing its WebGL context, the restored chart also exposed the same growth stage through the keyboard-operated market ledger. Fixed-angle captures are `outputs/reedbank/landing-t14.png` and `outputs/reedbank/market-t14.png`. Physical phones, human recognition and a real hosted clock remain untested.

## Reedbank towpath and the Willow Cut raft

Run `npm.cmd run world:play:reedbank -- --towpath --sell` and `npm.cmd run world:play:reedbank -- --towpath`. Each starts a fresh four-region world and two isolated Chrome profiles. Willow built the cooperage, Glasswake joined later and helped establish the market. Both trials filed the same barge order on tide 18. The offer showed the delayed ETA before dispatch. On tide 21 the late captain could allocate the single raft. The rival's complete chart response stayed equal across that private filing.

| Tide-21 order | Glasswake's credit after settlement | Willow's barge unloads | Willow's salt payment |
| --- | ---: | ---: | ---: |
| Sell to the cooper | 8, up from 5 | Tide 26 | 5 credits |
| Repair the public towpath | 5 | Tide 22 | 5 credits |

Both orders cost one store. Both charts retained the level-two settlement and fifth rack. The profiles and server closed before settlement and again after payment. Same-cutoff reads and reopens preserved the receipt, balance and shared works. The local D1 test restored an older pilot, settled a repair and paid the carrier once across concurrent reads. The independent rules test also delivered an unassisted ridge caravan on tide 22, let an unpaid towpath reopen naturally, rejected a stale tender, left an unsuccessful bidder's stores untouched, and waited until a future four-tide watch before applying the rule to a legacy world. All 102 world and five private D1 tests passed.

On 390 px Chrome with reduced motion, the late captain used the regional chart mark and filed by touch or keyboard. After keyboard filing, focus moved to Withdraw order. Losing WebGL exposed the same outcome in the market ledger. Local headless desktop samples ran around 30 draws per second, with zero resting draws under reduced motion. The fixed-camera examples are `outputs/towpath/sale-t22.png` and `outputs/towpath/repair-t22.png`. These runs used synthetic captains and accelerated local cutoffs. They do not establish how often human captains would sacrifice the three credits, or how the choice feels on a physical phone.

## Finding the Ochre crossings from the four-region chart

At `ef15339`, two new merchants each visited all four regions, chose Fennec Pans and the barge, zoomed out and selected Ochre March. Both landed at Rose Steps. The tide-4 phone capture is `outputs/route-landmarks/original-phone.png`.

Run `npm.cmd run world:play:landmarks` from the checkout. In two isolated local Chrome profiles (1100 × 740 keyboard and 390 × 844 emulated touch, both reduced motion), both captains visited White Reach, Rainward, Pearl Narrows and Ochre. Each scouted both actual crossings, toggled back to the regions, reopened their selected supplier and booked via the landmark. All three chart controls fit, stayed at least 44 px high and did not overlap. Scouting and filing left the other captain's full state response unchanged.

| Filed at tide 4 | Route | Sale at Galehaven |
| --- | --- | --- |
| Fennec Pans | Red Notch, three tides of forecast dust delay | Tide 10, 4 credits |
| Rose Steps | Sirocco Slip, final leg by barge | Tide 8, 5 credits |

Both profiles and the local server closed after filing. Reopening recovered both orders. Both captains closed and returned again with freight in motion. Only the ridge captain saw the dust warning on their own shipment. On tide 8 the next dispatch favored the ridge (tide 11) over the barge (tide 12). Disabling WebGL on the returned phone and visiting Fennec Pans by keyboard showed those same two quotes in the ledger. Receipts are specific to this market and its arrival order. The test uses an accelerated local clock. Real-player recognition, a physical phone and live hosted behavior remain unmeasured.

Local captures in `outputs/route-landmarks/` are `crossings-wide.png`, `red-notch-close.png`, `crossings-phone.png` and `slip-phone.png`. The last shows the selected handoff at touch width. `npm.cmd run world:play:wide` exercises the existing in-transit overlays, keyboard, reduced-motion rendering and WebGL fallback.

The local regression run passed all 102 world tests and five private-preview D1 tests. Both local Worker builds succeeded. Repeating the Reedbank storm repair with a late captain reopened the towpath and unloaded the waiting salt at tide 22 for 5 credits. The reduced-motion camera recorded zero resting draws per second in that run.

## The Heather League in the working fishery

Run `npm.cmd run world:play:league -- --film` for the local two-captain Chrome scenario. At tide 5 a new carrier bid for the one Amber Strand keg. Heather won it on tide 6 under ordinary load rotation. The missed tender took no keg or credit. The captain saw Cairnwick’s remaining keg, filed for ice runners, closed the server and browser, and reopened with the order intact. Their sled earned two credits at tide 9, the same tide as Heather’s one-credit cutter delivery. A second captain joined on tide 7, inspected the forked pennon by touch, then made an independent ridge salt sale at tide 11 for four credits. Filing left the first captain’s complete view equal. Both private views matched after a second cold restart at the settled cutoff.

In an otherwise identical tide-14 fixture with three salt lots waiting, the old cutter policy delivered on 18, produced nets on 20 and landed its first extra catch on 22. The new policy delivered on 17, made nets on 18 and worked a catch on 19. In the tide-5 control, removing the waiting salt kept Heather on the cutter. Broken ice or insufficient provisions also kept it there. Held against the ordinary working coast, merchants entering on tides 5, 15, 25, 35 and 45 earned their first pitch fares on tides 8, 18, 29, 39 and 49 respectively (2, 2, 1, 2 and 3 credits). These samples cover individually entering captains. They do not measure a coordinated blockade or prove that human players will read the pennon unaided.

`outputs/heather-league/warden-steps-phone.png` shows the loaded cutter beside the quay at 390 px. `outputs/heather-league/bell-skerry.png` shows it at the next mooring. Keyboard and reduced-motion touch emulation used separate profiles. The ledger shares the same public manifest. No human cargo or pending tender is projected in that manifest.

The recorded gameplay clip is `outputs/heather-league/heather-cutter.webm` (61 captured viewport frames over two seconds). Losing WebGL at Warden Steps still let the late captain follow the same voyage in the keyboard-operated ledger. The run passed 105 world tests, five local D1 tests, the previous four-region crossing test and both local Worker builds. The cold D1 rehearsal restored a four-region snapshot, settled overlapping missed tides as 3 + 0, and replayed the restored settled snapshot as 0 + 0. This used two synthetic local identities and disposable storage.

## One watch on two Alder approaches

On `4f1e98d`, two local Chrome profiles played into an occupied Alder mooring. The land suggestion selected one crew at Alder Downs and displayed a three-store landing. A single crew cannot take even an unsupplied occupied tile because the defender holds ties. The old touch-width decision is recorded in `outputs/alder-watch/before-challenge.png`. The current bearings filter out offers where the captain cannot afford even the minimum viable effort. They use public title, terrain, weather and the acting captain’s policy. They do not report an opponent’s actual guard or watch location.

Run `npm.cmd run world:play:watch` and `npm.cmd run world:play:watch -- --hold` from the Windows checkout. Alder Ward took the Downs and the Weald on tides 5 and 6. Birch Oar joined on tide 6, paid one store to move its mooring, then committed three crew and two stores in fees against the Weald. Both profiles and the server closed before settlement. Keyboard and 390 × 844 emulated touch used the normal chart and recovered the same filed orders.

| Tide-8 choice | Tide-9 settlement |
| --- | --- |
| Watch the Weald, stay compact | The five-store challenge tied guard three. Alder Ward kept both holdings. Birch Oar ended the tide with three stores and no land. |
| Watch the Downs, reach for Cairn Roads | Birch Oar took the Weald and could supply it. Alder Ward kept the Downs and acquired title to Cairn Roads, but lost the supply path through the Weald. |

A matched rules control kept the watch at the Downs and filed no expansion. The Weald still fell, isolating the effect of watch placement. A one-crew challenge failed even on that unwatched approach. With identical treasury room and a working producer, harvest earned one more store than watch. The ordinary attack remained private before resolution. Changing only the watch left an existing voyage intact, and stale or invalid changes left the whole world equal. JSON cold replay produced the same settled world. The check tests one contested crossing and two captains. It does not establish human preferences or balance across the full chart.

The gameplay captures are `outputs/alder-watch/downs-watch.png`, `weald-challenge-phone.png` and `weald-taken-phone.png` in that directory. The last shows the newcomer’s flag, restored supply and the option to invest their own watch after the capture.

The watch control retains keyboard focus when the standing policy changes. On the phone all three crew controls measured at least 44 × 44 CSS pixels. The contested free port took one extra ledger visit to reach: the 3D founding view prefers an open mooring, and moving to a fully occupied one requires the territorial ledger. This is the next discoverability issue observed in the playthrough. The terrain interaction was tested on local Chrome with emulated touch and reduced motion. Physical-phone and unaided human play remain open.

All 106 world tests and six local D1 tests passed. Two independently signed local sessions for the same synthetic captain verified that a standing-watch change preserves a voyage filed on the other device through Worker restart and overlapping reads. The returning Marsh Fell captain and the four-region salt-crossing browser regressions passed. Both Worker bundles built locally.

### First mooring, first foothold and first sale

On the previous build, a second free merchant arriving at tide 6 was assigned Sunport. The register gave no way to inspect occupied Hearth Quay. At 390 px, hit-testing the center of the visible logbook button returned the overlaid Home control. The fix offers an optional port survey beside the actual quay and separates the bottom controls. The four-region chart now reports nearby open and held approaches and the earliest possible contest settlement. Looking around changes no order, claim or treasury.

Run `npm.cmd run world:play:moorings` for two empty Chrome profiles, the regular world entry page, disposable SQLite storage and controlled tides. The desktop keyboard captain founds a merchant charter and takes a first foothold at T5, then a second at T6. The touch captain compares occupied Hearth Quay (zero open, two held, first filing T8 for settlement T9), cancels with their typed name retained, chooses Briar Quay and files a salt barge. Both profiles, the Chrome process and the SQLite-backed server close after loading. The same charter reopens at T10 to a four-credit sale at Galehaven. The survey stays closed. Inspecting and cancelling another port preserves the next filed order. Confirming the move to Hearth Quay costs one store, withdraws the filing and preserves the four credits. The captain then wins a supplied holding at Alder Weald at T11. The automated route and settlement checks do not establish how quickly an unaided person will discover those choices.

Captures from the local game:

- `outputs/first-mooring/first-port-phone.png` — “Can I land here?” Occupied Hearth Quay in the 390 × 844 touch viewport, with the crossed mooring ring and the earliest contest tide.
- `outputs/first-mooring/first-sale-return.png` — “Paid while away.” Returning captain’s four-credit sale beside Galehaven Smokehouse in the 1100 × 740 desktop viewport.

For the overnight recap, `outputs/heather-league/heather-cutter.webm` shows the working NPC freight crew and `outputs/alder-watch/weald-taken-phone.png` shows the late captain’s supplied foothold after the contest.

All 107 world tests and six local D1 preview tests passed. The port survey test checks founding protection against actual legal routes, identical readings before and after a private filing, and the legacy chart shape. The focused Chrome run exercised keyboard focus return, three 44-pixel-or-larger survey buttons, the logbook tap target, reduced motion and a refresh from the ledger after losing WebGL. Both local Worker builds passed.

The separate ten-minute `npm.cmd run world:playtest:check` run used the real local launcher. The crown took its selected holding at T8. The independent merchant sold at T11, returned, and later earned five credits from a second sale at T16 while the crown reopened the public ferry. The world reached T20; restarting the disposable launcher restored its starting state. These are automated Chrome runs with emulated touch. Unaided first-time players and a physical phone remain the next playtest gate.

### Rainward cord to a working Marsh seine

A single hand-laid coil can now earn two credits and stock the Alder ferry, or earn one credit on delivery to Marsh Net Loft and a berth stamp when the net actually fishes. Both Rainward looms can supply the boat. Marsh admits one strung or in-transit seine at a time. The smokehouse reserves one credit on loading, the crew still has to sail, and each completed conversion uses one coil. A lost tender retains its finished coil. The special frame leaves the regular tarred-net rack available. Old deliveries, existing queued orders and credit balances retain their meaning. Pre-version-three fisheries and jungle-only tables keep their existing outlets.

Matched at tide 10, a Marsh delivery produced one extra smoked catch and one trade credit. Alder produced one hawser and two credits. With the coil left on the loom, both counts were zero. One independent Ochre salt carrier and the Rainward carrier each earned a stamp for the same worked catch. Its ordinary two-credit catch allocation became available for northern freight. A second crew completed a real repeat delivery. Rival simultaneous orders, one-credit smokehouse reserve, full account, drying-frame capacity, JSON replay and legacy orders were checked. Two cold D1 sessions and overlapping tide reads reproduced one fare, one net and one catch.

The first implementation put every seine at the tail of the pitch queue. With commissioning on tide 7, the seine first worked on tide 40 with a salt delivery and tide 61 with local salt. The final frames share actual fishing turns. With otherwise identical conditions, the same seine worked on tide 13 with supplied salt and tide 31 with local salt. A tide-24 start worked at 31 either way. A tide-58 start worked at 67 versus 70. A waiting tarred net took the next catch ahead of a second consecutive seine. These cases establish a real dependency and a bounded number of other nets ahead; the catch date still depends on salt, market competition and tide phase.

Run `npm.cmd run world:play:seine` for the two-profile Chrome scenario through the normal local map. A 390 px touch captain commissioned at Crownleaf. A keyboard captain booked Ochre salt. After a complete browser and SQLite server restart, the crew recovered its working net and one credit on tide 8. The inland salt arrived on tide 9, the net came off the frame on tide 10, and both accounts received their own stamp. Repeated reads added no payout. The ledger showed the same result after WebGL context loss. The original Heron Sill phone/keyboard run still delivered both old routes and reopened the ferry at tide 17. Actual people, physical devices and hosted storage were outside this local playtest.

- `outputs/marsh-seine/loom-outlets-phone.png` — “Ferry hawser or fishing net?” The actual hand-laid coil and its two outlets at Crownleaf.
- `outputs/marsh-seine/marsh-seine-rack.png` — “Ready for salt.” The commissioned net hangs on the Marsh frame after cold return, with one credit paid.

All 112 world tests and seven local Worker/D1 tests passed. Both Worker targets built locally. The prior Heron Sill route and the new net boat each passed their real-browser scenarios.

### Four-region campaign audit and the Heather League’s trade account

Four paired 144-tide campaigns combine a crown that expands and contests land, a specialist who trades and then takes relief work, and a late captain who seeks two supplied holdings while taking regional orders and available repair work. All three use their personal charts. The live simulation supplies the NPC books, cargo, weather, nets and territorial costs. The pilot offsets were 0 and 9 tides. Offsets 22 and 37, different home ports, landing tie-breaks and newcomer arrival ages were reserved until after choosing the rule. Each coast saw four ferry floods, actual freight delays and territorial raids. At campaign age 60 a serialized copy resumes with pending orders; every subsequent settled state must equal uninterrupted play. Another captain’s regional trade view must remain identical across each private filing.

A credit stall counts only when the League has an empty hold, stock, a funded berth, sufficient net demand and no priority loft action, but cannot fit the cheapest fare in its account. Across all affected intervals its treasury could draw at least some money. The implemented test for drawing requires room for the entire shortfall. The change uses the existing player order for one tide. It reserves no future cargo. No tariff, stock, grant or treasury limit was changed.

| Starting offset | Longest credit stall, old → new | League departures, old → new | Extra smoked catches, old → new | Late captain’s gross regional receipts, old → new |
| --- | ---: | ---: | ---: | ---: |
| 0, pilot | 0 → 0 | 5 → 5 | 16 → 16 | 96 → 96 |
| 9, pilot | 26 → 1 | 5 → 7 | 21 → 22 | 85 → 87 |
| 22, reserved | 0 → 0 | 5 → 5 | 19 → 19 | 82 → 82 |
| 37, reserved | 7 → 1 | 6 → 7 | 20 → 19 | 95 → 83 |

On the affected pilot, total qualifying stall tides fell from 36 to 1. On the affected reserved table they fell from 13 to 1. That table also saw two worked reed seines instead of one. The late captain kept three supplied holdings, got a first foothold on their third active tide and received their first freight payment on the fourth under both rules. Their longest payment gap grew from five to eleven tides. The incumbent retained six holdings on both versions of that table. On the affected pilot the incumbent still held six but ended with three supplied instead of six. The specialist still completed 8–17 relief deliveries across the revised tables.

The specialist finished 129–133 of their 140 active tides with both credit and treasury full. They could still earn relief standing; this policy did not buy factors or experiment with every other way to spend money. The next comparison should pit those existing outlets against continued relief on the same coast before changing a cap. The four scripted tables do not establish a preferred human strategy or population-scale fairness.

The browser comparison starts at naturally reached tide 67 with six earned League credits. Version 4 used tide 68 to draw five; the other version retained six. On tide 69 Amber Strand had one keg and one berth left in the revised game, versus two of each in the older one. The League’s loaded crew and standard appeared only after the real loading commitment. A newly founded independent merchant used the other yard and delivered for three credits on tide 73 in both versions. The browser received no private League wallet or order. The two local captures use the same viewport, camera, yard and tide.

- `outputs/league-accounts/old-amber.png` — Amber Strand under the original fishery rules.
- `outputs/league-accounts/working-amber.png` — the loaded Heather League crew and the remaining berth at Amber Strand.

All 114 world tests and seven local Worker/D1 tests passed. The existing 56-tide SQLite tournament completed both seat rotations. The cold restore rehearsal rejected seven invalid or occupied restores and settled overlapping callbacks once. Both Worker targets built locally. Only the two comparison images were retained from the new browser fixture.

## Freight credit and harbour pilots · local decision study

**Keep the six-store retainer.** We tested whether spending six earned freight credits for the same one-crossing public pilot would give merchants with full accounts a useful next voyage. Currently, credits can already buy a salt factor, help file for a working berth, or transfer into an open treasury. Land upkeep, vessel provisions and harbour pilots use stores. Pilots help during residual swell on a named stretch and tide; they cannot clear the storm itself.

Four 144-tide campaigns used the same four-region geography, the live NPC and an incumbent territorial captain. Varying the opening tide, late captain's port and entry time produced different ownership, demand and weather. The returning specialist left six tides unfiled. The late courier earned six credits from real freight before seeking relief work. Each campaign also resumed a serialized copy at age 60 and compared every subsequent tide.

| Coast offset | Late entry age / port | Distinct calls, returning / late | Bonded calls, returning / late | Faster than best free ETA, returning / late | Specialist tides at both caps / 140 |
| --- | --- | --- | --- | --- | --- |
| 0 | 24 / 0 | 17 / 14 | 16 / 11 | 1 / 0, unbonded | 129 |
| 9 | 35 / 4 | 11 / 8 | 10 / 5 | 0 / 0 | 130 |
| 18, held out | 39 / 20 | 15 / 10 | 13 / 9 | 0 / 0 | 133 |
| 31, held out | 27 / 8 | 11 / 7 | 10 / 5 | 0 / 0 | 133 |

There were 230 decision observations across 93 distinct captain/commission pairs. On 79 pairs the carrier had a bond for at least one decision. A credit retainer beat the best free ETA for zero bonded pairs. We deliberately quoted unbonded captains as well. That produced one additional possible own-cargo use on the initial coast, at tide 22, when an Outer Sound pilot could shave one tide. Neither held-out coast offered one.

The experiment uses the engine's posted pilot windows, eligible cargo, course, stocking rules and forecast. It compares a loaded ship's present course or a fresh shipment from any legal depot with the best free current dispatch or diversion on the same commission. Booking consumes the current order. A captain on an unclaimed job must therefore file the packet one tide later. Quotes cannot reserve a disputed job. The study does not price goodwill from helping a different crew, an unannounced future shipment or a sequence of later diversions. These are four scripted populations on one authored map.

**When saving pays.** On held-out offset 18, at tide 33, the selected unpiloted departure quoted tide 39 and the pilot quote offered 38. Another stocked depot offered 36 without any retainer. Those were competitive quotes. A separate matched branch began with an actual loaded packet, eight earned credits and twelve stores at tide 46. Sponsoring Outer Sound's tide-52 window and drawing back into its treasury used two orders. The packet delivered at tide 48 for two standing in both branches. Saving ended at twelve stores and eight credits; the sponsor ended at twelve and seven. The window came four tides after the ship had arrived.

**What a useful service looks like.** Two independent local browser charters retained the Alder crossing by keyboard and dispatched a courier using a 390 px, reduced-motion viewport. On the courier's selected outside course the public pilot advanced arrival from tide 34 to 33. The sheltered diversion remained open for tide 32. The courier chose to hold course, crossed on tide 32 and settled once on 33. The restored ledger now displays the delivery text in its own status element, while the 3D packet independently displays stores and seals. The browser run originally found both receipts had the same DOM ID. The 3D route also passed withdrawal, keyboard dispatch and a restored phone receipt showing +3 stores and +2 seals.

Reproduce the study with `npm.cmd run world:study:pilots` and `npm.cmd run world:study:pilots -- --holdout`. `npm.cmd run world:test` passed 116 tests. `npm.cmd run world:preview:test` passed eight local D1 tests, including independent sealed orders, cold reopening, a stale filing, duplicate reads, one public booking and one settled packet. The older cookie-era save test passed. The two browser checks are `npm.cmd run world:browser -- --pilots` and `npm.cmd run world:packet-deck`. The phone capture is `outputs/harbour-pilots/02-guided-course-phone.png`. These runs used disposable local data and synthetic captains.

**Next question for playtesting.** Place two captains where one can sponsor another's named crossing. Observe whether they coordinate a retainer before the courier uses the free diversion. That would test an actual reason to spend which the own-cargo comparison cannot measure.

## Four-region camera and idle scheduling

A Cairnwick crew and the Heather League each carried pitch to Marsh Net Loft via the lee cutter route in the ordinary four-region game. The starting world is the naturally reached campaign checkpoint at tide 67. A new charter enters via the normal page, books from the other yard, sees the two active crews and follows its own consignment. On tide 71 the player hauls the pitch to the cutter landing while the League is already at sea. The shipment reaches the selected loft on tide 73.

**Fixed a multiplying animation loop.** When zoom crossed the strategic threshold, the chart changed lane visibility during camera projection. That requested a frame from inside the running frame. The end of the same frame separately requested another. Subsequent zooms accumulated callbacks. Both paths now use one guarded request. This is especially important on desktop, where a moving camera may draw at each display refresh. All terrain, vessel work, lighting, water, markers and geometry use the original rendering path.

| Measured phase | Baseline duplicate callbacks / duplicate scene draws | Revised duplicate callbacks / duplicate scene draws | Median time between distinct draws, before → after |
| --- | --- | --- | --- |
| Desktop, three wide-to-close approaches | 586 / 574 | 0 / 0 | 16.7 → 16.7 ms |
| Desktop, three close idle samples | 1,012 / 20 | 0 / 0 | 33.3 → 33.3 ms |
| 390 px touch, three approaches | 633 / 0 | 0 / 0 | 33.3 → 33.3 ms |
| 390 px touch, three close idle samples | 996 / 0 | 0 / 0 | 33.3 → 33.3 ms |

With the shipment filter released, the busier overview showed 17 authored lanes, 76 draw calls and 117,679 triangles per frame. Both viewports followed a moving crew from that network into the loft on tide 72. On this single open-network approach desktop went from 393 submissions (343 duplicate) to 50 (zero duplicate). Phone callbacks fell from 424 to 53 while both versions drew 27 frames. The revised network view and its approach had zero duplicate draws or callbacks. The retained capture instead follows one actual cargo so its destination and due tide can be read.

On desktop the three tracked approaches submitted 722 scene frames before and 149 afterward. The baseline count includes repeat draws with the same browser animation timestamp. At the stationary widest scale both builds submitted 58 draws and 117,746 triangles per scene frame. At the loft both submitted 21 draws / 100,842 triangles on desktop and 12 / 100,388 at phone width. Desktop movement p95 between distinct draws was 16.8 ms in both samples. Renderer CPU submission p95 was 0.3 ms on both desktop runs; this timer does not measure GPU completion or display presentation. The measured benefit is less work for the same observed cadence.

**Reproduce.** On the reviewed checkout run `npm.cmd run world:profile:coast -- --baseline`, then `npm.cmd run world:profile:coast -- --capture`. The first serves the camera module from local Git commit `0556b76` to its disposable browser context. Both use the same inputs, world and instrumented Three.js render call; the shipped JavaScript has no benchmark probes. Each run uses one Headless Chrome process and one profile at a time. The wide view settles before a 1.5 s sample. Each of three zoom-ins is followed by 1.4 s of close idle measurement. Transition intervals are calculated within each approach from distinct browser timestamps. Counts vary slightly with refresh alignment and input timing. A repeated timestamp during a phase counts as a duplicate callback or draw. Neither device profile uses a synthetic enlarged map.

Recorded on Windows build 26200, Core i9-14900KF, GeForce RTX 4070 SUPER, Chrome 158.0.8127.37 with ANGLE/D3D11. Desktop was 1280 × 800 at DPR 1. The touch viewport was 390 × 844 at DPR 2 with the game's 1.35 renderer cap. Both used the same desktop GPU. Both opened the route destination by player input, confirmed two active carrier animations, reached the promised delivery tide, and stopped scheduling frames when reduced motion was enabled and the camera settled. The local overview capture is `outputs/coast-scale/two-cutters-overview.png`.

**Next scale test.** The camera still submits all 92,823 coastal terrain triangles at the loft. Test spatial culling of that mesh against the same approach before adding more land. Check the wide-view draw cost, tile picking and coastal silhouettes. The 116-test world suite and local preview build passed. The separate bridge browser check also passed a real landing, touch picking and pinch, a 390 px cold return, keyboard access and the fallback ledger. Physical-phone thermal behaviour and a substantially larger authored map remain unmeasured.

## Coastal terrain visibility at Marsh Net Loft

The accepted renderer groups the 120 coastal hexes into nine occupied blocks on an 8-column by 6-row grid. Each original cliff, tree, building and pier stays with its source hex. Every block uses the same painted material and a bound computed from its actual vertices, including overhangs. Three.js uses those bounds separately for the view and the shadow camera. The surf remains a single small mesh. There is no distance threshold, mesh swap or streaming delay.

A matched run used the two-cutter delivery from the previous camera study. The alternative builds differed only in the static coastal mesh. The first candidate used 16 smaller blocks. Nine rejected 51.3% of the original close-view coastal triangles on desktop and 67.1% at phone width. That recovered most of the finer partition’s savings and reduced its wide-view overhead from fifteen extra submissions to eight.

| Real camera and metric | Original single mesh | 16-block candidate | Accepted nine blocks |
| --- | ---: | ---: | ---: |
| Loft, desktop coastal triangles | 92,823 | 36,036 | 45,193 |
| Loft, 390 px coastal triangles | 92,823 | 25,517 | 30,554 |
| Loft, desktop total scene draws | 21 | 25 | 23 |
| Loft, 390 px total scene draws | 12 | 15 | 13 |
| Tracked overview, total draws | 58 | 73 | 66 |
| All 17 sailing lanes visible, total draws | 76 | 91 | 84 |

The nine-block loft submitted 53,212 total triangles on desktop and 38,119 at phone width, down from 100,842 and 100,388. The full overview retained all 92,823 coastal triangles. The median interval between distinct frames held at 16.7 ms during desktop approaches and 33.3 ms during phone approaches and at rest. There were no duplicate draws on either viewport.

We separately sampled elapsed GPU time around the scene draw using asynchronous WebGL2 timer queries, once per four frames, consuming only completed, non-disjoint results. In the matched original/nine-block runs, median GPU time during the tracked approach went from 2.2 to 1.7 ms on desktop (37/38 samples) and 1.5 to 1.1 ms on the narrow view (20/21). Other phases were mixed. Desktop close idle went from 1.9 to 2.4 ms and touch close idle from 1.4 to 0.8 ms. The open-network overview had only eight GPU samples per configuration; its narrow-view median went from 1.6 to 5.3 ms. The reason to keep the blocks is the repeatable rejection of offscreen vertices with bounded wide-view overhead. These samples do not establish a general frame-rate or battery-life improvement.

**Visibility and input.** A local browser probe compared all 92,823 faces with the original geometry by hex, including vertex positions, normals and colours. For each viewport it inspected the strategic overview, the selected loft, four outer coastal hexes (9, 23, 101 and 119), the settled result of rapid zoom and pan, and three camera positions recorded during the gesture. It cast rays near the viewport corners and edges and through visible hex centres. The comparison reached all 120 hexes. The phone gesture used native multi-touch input; desktop used wheel and drag. The test repeats each render with block culling disabled, including shadow regeneration. A single pixel difference fails this check. It also compares against the complete original single-mesh framebuffer, where changing draw order can affect coincident surfaces. In the final run all 1,313 pick rays agreed (683 desktop, 630 touch). Turning culling off changed zero pixels across all 20 comparisons. Against the original mesh, the largest difference was nine desktop pixels or twelve touch pixels in one image. Both versions of the loft were pixel-identical. The camera study still verifies independent crews in motion, keyboard/touch routing, reduced-motion idle, and tide-73 delivery.

**Reproduce.** Run `npm.cmd run world:profile:coast -- --terrain-baseline` and then `npm.cmd run world:profile:coast -- --terrain-check --capture`. The baseline mesh comes from local Git commit `f8d5d78`. Timer queries, reference meshes, image readback and controlled corner poses exist only in the local test browser. The retained gameplay image is `outputs/coast-scale/marsh-loft-terrain.png`. The original procedural source changed in `world/coast-mesh.js`; no new external art was introduced. The machine, browser and DPR settings match the preceding camera study. All 116 world tests, the bridge browser regression (including a real landing, cold rejoin and no-WebGL fallback), and the local preview bundle passed. Actual mobile silicon and thermal behaviour remain untested.

## Rillwater Reach, opt-in local frontier

The local frontier appends 33 coastal land hexes to the original 120. Thirty-two are contestable and one is Merehaven’s shared mooring. The appended land includes 11 woods and three estates. There are 67 new internal land edges and nine connections to five original shoreline hexes. All use axial adjacency, supply, upkeep and the existing landing rules. The other three regions use their usual sites and routes. The canonical launch retains its original geometry, tile IDs and database. Opening either saved chart with the opposite launch mode fails before initialization or tide advancement.

**The run to the mill.** From Merehaven the river road takes three successful landings through Hook Weir and Willow Causeway. Both feel a Reed Country surge. The five-landing high road passes High Coppice, Tor Gate, Bracken Stair and Dry Sledway. These four approaches stay sheltered. Its extra holdings also raise upkeep. Rillwater Mill is a productive, flood-exposed estate at the meeting of the routes. The public mooring remains available when the mill changes hands. The existing six-hour tide and forecast are shared with the old coast.

| Measured consequence | Result |
| --- | --- |
| Real browser filings | The high-road captain founded at T4 and the river captain at T5. At T8 the later captain held the mill and had 3 supplied holdings and 10 stores. The rival held 4 supplied holdings and 8 stores. |
| Exact-rules continuation | Respite delayed a challenge. The ridge captain filed a three-crew landing at T10, took the mill at T11, and left the river captain with two supplied holdings. Replaying the filing yielded identical state. |
| Matched T10 surge | At Hook Weir, one crew on harvest failed and ended with 4 stores. Shelter secured the weir and ended with 5. One crew on harvest at High Coppice secured it and ended with 6. |

**Browser checks.** Two isolated Chrome profiles used the normal founder and seven real paid orders. With both profiles closed, the local HTTP server and SQLite handle were stopped and reopened. Both pending orders returned to the correct charter and resolved at the next due tide. Public kingdom records contained no pending orders. Desktop keyboard and 390 × 844 touch/reduced-motion input both worked. After WebGL context loss, the phone ledger displayed all 153 selectable polygons and selected the same mill. The overview marker returned to Merehaven and its **Compare approaches** control. Captures from the unmodified game scene are in `outputs/rillwater/rillwater-overview.png`, `merehaven-close.png` and `river-road-phone.png` in the same directory.

**Scale check.** The same tide-67 two-cutter fixture was generated on the chosen chart from founding. The carrier used the original port 4 on both maps. On Windows 26200, Core i9-14900KF, RTX 4070 SUPER, Chrome 158.0.8127.37 (ANGLE/D3D11), both voyages settled on T73. The desktop viewport was 1280 × 800 at DPR 1. The touch viewport used DPR 2 with the existing renderer cap. Measurements below count the actual submissions in the colour pass.

| Same view | 120-hex coast at e903ddd | 153-hex coast |
| --- | ---: | ---: |
| Wide coastal terrain triangles | 92,823 | 119,643 |
| Tracked overview scene draws | 66 | 70 |
| Scene draws with all 17 lanes visible | 84 | 88 |
| Marsh Net Loft desktop terrain triangles / scene draws | 45,193 / 23 | 45,193 / 23 |
| Marsh Net Loft phone-width terrain triangles / scene draws | 30,554 / 13 | 30,554 / 13 |

In the added region, the close desktop Merehaven composition submitted 66,875 coastal triangles and 30 scene draws. The phone Hook Weir composition submitted 51,398 and 15. On the larger chart, measured median intervals were 16.7 ms during zoom and 33.3 ms at rest on both viewport sizes. Reduced-motion idle released the animation callback. A territory race and a GPU-equipped desktop establish feasibility for this extension. Larger empires, human route preferences, physical phone thermals and further board growth still need testing.

**Reproduce.** Run `npm.cmd run world:test`, `npm.cmd run world:frontier:check`, and `npm.cmd run world:profile:coast -- --frontier`. All 120 world tests, all 48 match tests, the original `npm.cmd run world:bridge` flow and the local preview build passed. A separate CLI launch created only `merehaven-frontier-v1.sqlite` in its temporary directory and returned 153 land hexes from the loopback host. The scoped original art sources for backup are `public/merehaven-chart.js` (authored terrain and landmark layout) and `world/coast-mesh.js` (procedural wheel, mill and flood poles). The frontier uses the existing Crownreach painted terrain, boats, vegetation and lighting.

## Rillwater Mill in the working landscape

**What the player can see.** On the T8 capture at `0dd9c57`, the mill was hard to distinguish from an estate cottage. Its side-mounted wheel was nearly edge-on, and the harbour’s high and low approaches looked like separate patches of fields. The revised chart follows the same seven landings around the same inlet. A shared weighing gate marks Merehaven. Timber sleepers lead past the flood poles on the low road. A stone-edged road passes between the crags. Both meet at a gabled mill with a front-facing paddle wheel, a receiving bench and a grain tally. Road vertices follow the underlying terrain triangles. The architecture and roads are original procedural meshes.

The reference was the previously verified gameplay at 5:08, 8:34 and 13:43 in [ThinMatrix’s HomeGrown devlog](https://www.youtube.com/watch?v=WTUB5HXJs94). Its compact silhouettes and feedback at the working object informed the comparison. This pass compared fixed-camera local gameplay against those recorded observations. The video could not be replayed here.

**What triggers the work.** After upkeep and storage limits have settled, the owner receives a private dated tally when the supplied mill contributed at least one spendable store. The receipt records existing harvest income. The owner sees the wheel turn once, a flour sack move to the bench and the tally rise, over 840 ms. A flooded mill fed from a parish reserve earns no mill tally. Shelter can keep the mill working. A full purse or severed supply link also suppresses the receipt. The rival sees the public territorial claim. A same-tide refresh and cold reopen restore the credited pose. Reduced motion goes straight to it.

**Evidence and reproduction.** Run these sequentially in the project checkout:

```powershell
npm.cmd run world:frontier:check -- --mill-before
npm.cmd run world:frontier:check -- --mill --film
npm.cmd run world:frontier:check -- --mill --reduced
npm.cmd run world:profile:coast -- --frontier
```

The first command loads the original client modules from local Git commit `0dd9c57` in the test browser. Both clients complete the same paid landings on isolated SQLite worlds. The later river captain receives the mill at T8 with 10 stores and three supplied holdings. The rival has eight stores and four. Reloading the private receipt leaves those balances intact. Tests also distinguish naturally worked land from a parish reserve, a capped purse and a broken supply link. All 120 world tests passed along with the original coast browser regression and the local preview build.

The accepted desktop mill view submitted 37,385 static coastal triangles and 22 total scene draws. The matched original submitted 38,911 and 19. The moving wheel, sack and tally are counted in scene draws separately from the static terrain. The tracked overview submitted 118,117 static triangles and 71 draws, previously 119,643 and 70. The unchanged Marsh Net Loft close-up retained 23 desktop draws and 13 at phone width. The existing two-cutter voyage reached T73 on both. Median intervals were 16.7 ms during desktop approach, 33.3 ms during phone-width approach and 33.3 ms at rest on this i9-14900KF / RTX 4070 SUPER / Chrome 158 machine. Mobile emulation shares that GPU. The 390 px reduced-motion run rendered one wheel pose and stopped drawing once settled. No new recurring animation callback was added.

Matched captures are in `outputs/rillwater-work/before/` and `outputs/rillwater-work/after/` under the same names: `river-fork.png`, `mill-close.png` and `mill-phone.png`. The local clip `after/first-mill-grain.webm` records the actual T7–T8 settlement. Original art and motion sources for backup are `world/coast-mesh.js` and `world/coast-camera.js`; the authored chart dependency is `public/merehaven-chart.js`. Physical-phone legibility and whether a first-time human can infer both routes unaided remain open.

## Rainward Weald · Crownleaf ropewalk

Start a local four-region world with `npm.cmd run world:play`. Open the map's strategic view and select **Rainward Weald** to reach Crownleaf Loomhouse. A merchant can commission a coil for one store. The working frame moves when the order takes effect, and a tied hawser hangs from its rail when ready. The sheltered boardwalk leads the loaded porter down to the existing Sill footpath. The same cord can instead equip the Marsh fishery.

The matched close camera at `1e42d66` showed a generic shelter and a flat ring. The new stepped shore, buttressed figs and grouped undergrowth frame an open-sided ropewalk. The red shuttle, drying bast and vertical cord are recognizable at different stages. A resolved personal commission triggers one short pass. Existing public bast stocks determine the bundles on deck. Cold entry and reduced motion display the current pose immediately. The prior review of ThinMatrix's [HomeGrown devlog](https://www.youtube.com/watch?v=WTUB5HXJs94) at 5:08, 8:34 and 13:43 informed the grouped vegetation, object-level feedback and clear silhouette. Video playback was unavailable for a fresh independent comparison during this pass. All new geometry and animation were authored in the project.

| Local check | Observed outcome |
| --- | --- |
| Fresh merchant, desktop keyboard | Commission resolved T5, public raw stock fell from two to one. The shuttle showed 24 positions and one finished coil appeared T6. Clicking its geometry reopened the station. |
| SQLite cold reopen and return | Closed the browser context and server, reopened the database, restored the same charter and compared its ready order. An independent anonymous read saw no personal braid or cargo. |
| Two outlets | Alder footpath boarded T9 and delivered T10, leaving two credits and one public hawser. Separate Marsh charter boarded T7, crossed Kingfisher Bend T8 and finished T9 with one credit and one installed net. Alder's rack stayed empty in that run. |
| 390 × 844 touch and reduced motion | Tapped the projected shuttle on the canvas, filed real orders on both routes, saw a single shuttle position, and observed zero renders during the settled close and strategic sampling windows. |
| Regressions | All 120 world tests passed. The existing Rainward browser scenario retained both old orders, exercised a second loom, high and low water, fallback ledger and the T16 ferry reopening. The private preview Worker built locally. |

Matched measurements used real game actions in headless Chrome on the same Windows i9-14900KF / RTX 4070 SUPER desktop. Each cell gives renderer draw calls and submitted scene triangles. The desktop viewport was 1280 × 800. The phone viewport shared the desktop GPU. Desktop median frame intervals during the 950 ms samples were 33.3 ms close in both builds and 16.7–16.8 ms at strategic scale across runs. Median CPU time inside the draw submission was 0.2 ms close and 0.2–0.3 ms strategic. These samples include the game's frame pacing and do not measure GPU time or physical-phone performance.

| View | Before | After |
| --- | ---: | ---: |
| Desktop ready cord | 9 / 20,796 | 11 / 22,164 |
| Desktop strategic cargo | 48 / 115,974 | 49 / 117,398 |
| Phone ready cord | 6 / 7,645 | 8 / 9,013 |
| Phone strategic cargo | 47 / 115,934 | 48 / 117,326 |

Reproduce with `npm.cmd run world:play:loom -- --before`, then `-- --film`, `-- --phone` and `-- --phone --marsh`. The harness uses disposable loopback worlds and removes its SQLite files after closing Chrome and the server. Matched local images sit in `outputs/crownleaf-work/{before,after}/`; the 2.1-second working-to-ready clip is `after/from-reed-to-cord.webm`. Source artwork is in `world/jungle-mesh.js`, with motion, picking and scene integration in `world/coast-camera.js` and object-pin placement in `world/deck.js`. Reproduction also uses the existing `world/jungle-catalog.js` and `world/coast-mesh.js`. Unaided station recognition, physical-phone rendering and human touch accuracy remain playtest questions.

## Rose Steps · booking the salt train

Run `npm.cmd run world:play`, open `http://127.0.0.1:4188` and choose **Ochre March** from the strategic map. At Rose Steps the striped booking arm reads the public ridge quote for a load filed now. Down means that shipment would meet dust. Up means it would reach the pass in clear weather. The current dust itself appears at Red Notch. Water jars mark the road toward Tamarisk Well and the barge. Selecting the arm opens the producer, including both routes and their arrival tides. The ridge button carries the advisory as an accessible description.

The visual comparison used the previously reviewed HomeGrown frames at 5:08, 8:34 and 13:43 for clustered details and feedback on the working object. Fresh video playback was unavailable. [ThinMatrix devlog](https://www.youtube.com/watch?v=WTUB5HXJs94)

The original Rose and Fennec producers shared a small striped tent. Rose now has stepped brine terraces, a shaded adobe packing house and a packer at the fork. On acceptance of the captain's own Rose order, the parcel travels from the bench to the rear pack saddle. Reduced motion and cold return go directly to the resolved load. A raised or lowered arm needs no idle animation. Crownreach's regional data drives both signs independently and the new models use the existing geometry, order and save contracts.

| Playable check | Observed result |
| --- | --- |
| Two starting charters at the same yard on T4 | The arm was down while the pass was still clear. Desktop keyboard chose ridge, 390 × 844 touch chose well and barge. Both paid the established two-unit load cost. The other charter's full view was identical before and after the second captain filed. Both could select the arm on the canvas. |
| Restore and settle | Closed both contexts, browser and SQLite server after loading on T5. Reopened the same charters with their own laden trains, without replaying the dispatch. The ridge train stayed at Rose on T6 while the barge carrier reached the well. The barge sold at T8 for five credits. The ridge train sold at T10 for four. |
| Reversal | At T8, current dust persisted while the booking arm stood raised. A new ridge run was quoted T11 against T12 by barge. The two earlier orders had exhausted Rose supply, so the returning merchant used Fennec stock. That ridge train reached Red Notch on T10 and sold on T11 for two credits. |
| Compatibility | All 120 world tests passed. The four-region landmark browser regression exercised strategic navigation, keyboard, touch and the no-WebGL ledger. The original regional browser preserved two older charters and their pending coastal landing, exercised a cold sale and checked the resulting Galehaven price. The local preview Worker built. |

Reproduce the matched run with `npm.cmd run world:play:salt-yard -- --before` and `npm.cmd run world:play:salt-yard -- --film`. The baseline serves the three changed player modules from local Git commit `47668e2`. Each run creates a disposable world and closes its browser, server and database. The 1100 × 740 desktop and 390 × 844 reduced-motion viewports ran in headless Chrome on the same Windows machine (i9-14900KF, RTX 4070 SUPER). At the T4 yard, scene draws / triangles went from 3 / 5,650 to 4 / 6,174; at strategic zoom with cargo, from 51 / 117,264 to 51 / 117,788. The reviewed Rose camera is closer. Desktop median intervals over 950 ms were 33.3 ms in both versions. Median CPU draw submission was 0.2 ms close in both, and 0.3–0.4 ms at strategic scale. The reduced-motion phone view rendered zero idle frames at both scales. The measurements cover submitted scene geometry and CPU-side rendering. Physical-phone thermals, GPU duration and unaided human interpretation of the signal remain unmeasured.

The matched yard and chart images are under `outputs/rose-steps/{before,after}/`. Compare `booking-phone.png` against `clear-phone.png` at the same camera. `after/packing-the-ridge-train.webm` captures the accepted order. Original authored geometry and motion for backup are `world/coast-mesh.js` and `world/coast-camera.js`. Accessible control copy is in `world/regional-instrument.js`. The existing geographic and weather catalog is `world/regional-catalog.js`.

## White Reach · the Blue Gate pilot lights

From `npm.cmd run world:play` at `http://127.0.0.1:4188`, select **White Reach** and **Compare crossings** at Cairnwick Station. Joined tracks and parted floes show the surface **now**. The pilot cairn answers a different question. Two lamps mean that a newly booked sled will reach the crossing without an ice wait. One lamp means the booking includes a wait. Select the cairn to compare the actual loft arrival tides and fares. The lamps report ice timing only. Both routes still need stock and a funded berth. A cutter crew needs no private provision.

At `8e0e65b`, the raised boom on intact ice looked open even if the next sled would miss the window. At Cairnwick a cottage and a shallow amber disk did little to distinguish a pitch yard. The new fixed lower light and raised second lantern stand beside sculpted pressure ice. Skid marks travel with individual plates. The stone pitch kiln, retort, worker and sledge ways give the keg an identifiable source. Public supply controls how many barrels sit on the ways. A witnessed, accepted personal order sends a barrel from its slot into the sledge. A cold or reduced-motion view shows the laden runner at rest. The standing time of the lamps adds no animation loop. The paired gameplay shots use the clustered silhouettes and feedback at the object studied in ThinMatrix's devlog at 5:08, 8:34 and 13:43. Those frames had been reviewed earlier in the project. [HomeGrown reference](https://www.youtube.com/watch?v=WTUB5HXJs94)

| Tide | What the local captains observed |
| --- | --- |
| 6 | The Heather League took the Amber keg on its funded cutter run. The losing claimant had no cargo or credit. At Cairnwick, two lights accompanied a sled quote of T9 against T10 by cutter. The captain switched yards and filed the sled order. |
| 7 | The private filing survived a complete browser and SQLite server restart. The captain saw the Cairnwick keg load. A new 390 px captain saw the public rival at Warden Steps. The tracks still joined, but one light warned that a fresh sled would now arrive T15 versus T11 by cutter. |
| 8–9 | A second cold reopen restored the loaded sledge. The existing booking crossed at T8 while the rival reached Bell Skerry. Both delivered T9. The loft held two kegs and the runner received its two credits once, including on repeated reads. |
| 13 | The plates were still apart, but the second lantern was up. The authoritative quote now had zero ice wait for a fresh booking. |

Matched Chrome runs used the same two charters and tides. In a settled 950 ms sample on the Windows i9-14900KF / RTX 4070 SUPER, the 1100 × 740 desktop drew 28–29 frames before and 29 after. The 390 × 844 emulated touch layout with reduced motion drew zero during both idle samples. Draw calls / submitted triangles were 19 / 52,695 → 19 / 53,776 at the desktop gate and 17 / 43,459 → 15 / 44,300 at the pitchworks. At phone width on last ice they were 20 / 57,224 → 18 / 49,528. The strategic chart successfully tracked the rejoined shipment, with 52 / 117,677 before and 50 / 118,627 after. Camera framing changed as well as geometry. These are scene submissions on one desktop GPU; physical-phone frame time and whether a new player can infer the two-light rule unaided remain open.

Reproduce with `npm.cmd run world:play:cairnwick -- --before` and `npm.cmd run world:play:cairnwick -- --film`. The baseline uses the three original client modules from the stated commit. Matched map images are in `outputs/cairnwick-lights/before/` and `after/`. `after/pitch-to-runners.webm` shows the accepted order and `after/runner-at-blue-gate.webm` shows the booked crossing and the rival cutter. All media are actual viewport captures. Each run closes the fixture server and Chrome and removes its temporary database.

The normal CLI ice run delivered the early sled at T7 for two credits and the later cutter at T13 for one. Its wall-clock breakup, keyboard route selection and no-WebGL comparison passed. The independent League regression recovered both private views after restart. The legacy regional browser recovered two old charters and their pending orders, then made one extra smoked catch with a dressed net and Galehaven salt. Two stale browser expectations still called the displayed item a “tarred net”; the previous commit already used “fishing net”. Updating those expectations retained the numeric state, payment and ledger checks. All 120 world tests passed and the preview Worker built locally.

Original authored meshes and loading poses are in `world/winter-mesh.js`. Camera framing, public forecast binding and private motion are in `world/coast-camera.js`. The accessible lamp reading is in `world/winter-instrument.js`. Source dependencies include the existing `world/winter-catalog.js` and `world/coast-mesh.js`.

## Canonical campaign and cold-return timber receipts

Two independent synthetic accounts played the same four-region world from tide 4, once with a public repair and once with a private sale. Both runs used the local preview Worker and disposable D1, the canonical chart, Chrome, and reduced motion. Willow Ward filed land and jungle orders by keyboard at 1120 × 760. Lantern Packet booked salt freight by touch at 390 × 844. Both recovered their own sealed opening order after closing the two profiles and restarting the gateway before cutoff. Filing a new private order left the other captain’s complete state response unchanged.

| Tide | Observed through play |
| --- | --- |
| 8 | Willow held supplied tile 9. Lantern’s Rose Steps barge settled for five credits. Both captains saw the Heather League cutter at Bell Skerry and the first salt lot at Reedbank. |
| 14 | The Fennec ridge shipment had landed at tide 11. Two salt lots expanded Reedbank to five racks. A commissioned Crownleaf coil reached Alder by footpath and supplied a hawser. |
| 22 | The storm held Lantern’s second Rose Steps barge at the damaged towpath. The projected natural opening was tide 26. The existing five-rack settlement survived. |
| 23–26 | Willow’s repair reopened public freight at tide 23 and Lantern received three credits once. In the matched sale, Willow earned three credits, Lantern’s cargo was still held at tide 24, and the same three-credit freight settled at tide 26. Both captains could then file their next orders from the chart, for landing 24 and the Fennec ridge road. |

At baseline `b1f47f1`, Willow’s accepted repair was already durable in D1, but returning at tide 24 opened the chart with no object selected. Lantern saw a receipt at Galehaven. The client now shows the latest qualifying private receipt at its location, including a timber repair or a private sale. Both profiles saw the shared towpath result. Only Willow saw the attribution to its timber. The existing priority for a lost holding is preserved. The fix uses the existing receipt and checkpoint fields.

With all profiles and the gateway closed, two concurrent local writer calls at each missed cutoff advanced four, four and two tides in the repair run. The sale run included two further tides through natural reopening. At each cutoff, one call advanced the entire due batch, the other advanced zero, and a stale replay changed neither revision nor state. The journal held exactly one row per tide from 1 through the final tide. Fresh sign-ins recovered their original seats. Public ownership, weather, deadline, market progress, regional states and NPC freight agreed across the profiles. Both runs completed without a browser page error.

Reproduce the repair with `npm.cmd run world:preview:campaign -- --capture` and the counterfactual with `npm.cmd run world:preview:campaign -- --sell`. The tide-24 pair is `outputs/canonical-campaign/crown-repair.png` and `outputs/canonical-campaign/merchant-delivery.png`. Both are reopened gameplay views. No new art assets were introduced.

Regression results on this checkout: 120 persistent-world tests, eight preview/D1 tests, one multiplayer storage-isolation test and 48 match tests passed. Both Worker bundles built locally. The runs used synthetic sign-ins, an emulated touch viewport and explicit local cutoff invocations. Real Google consent, human interpretation on a physical phone and an unattended hosted scheduler are separate gates.

## Reedbank public tow signal

At `4c7d9de` every captain could see the broken boom. Only the carrier knew whether a barge had actually been held there. The new timber diamond lets the carrier volunteer that single fact during a useful repair window. It appears at Galehaven and changes the Pearl Narrows strategic marker to **Timber requested**. The landed crew can follow the marker, haul the raft, sell it, or keep its tide for another order. The working model retains the newly laid planks after a repair.

Two independent local Worker/D1 accounts reached the site through different routes. At tide 22 the phone captain selected **Hoist public tow signal** at Sirocco Slip. Until that tap the helper’s view contained no request. After the tap the helper’s entire response differed by exactly one boolean. Closing both profiles and the gateway preserved the signal. The crown’s fresh desktop profile found it via keyboard at strategic zoom. Filing the crown's choice still produced no change to the merchant’s view before cutoff.

| Response to the same tide-22 signal | Outcome |
| --- | --- |
| Repair | One store and the crown's tide order reopened the path at tide 23. The merchant received three credits once. |
| Sell | The crown received three credits at tide 23. The diamond came down because the only raft was taken. The merchant kept its cargo and received three credits at the natural opening on tide 26. |
| No tender (rules test) | The diamond came down at tide 25, when filing could no longer help. Natural reopening paid the barge at tide 26. |
| Two repair tenders (rules test) | One crew supplied the raft, the other kept its store. Replay gave the same outcome. |

The rules test also checks that an unladen captain and a moving barge cannot make a request, a second hoist adds nothing, and hoisting preserves a previously filed landing and standing policy. Accounts and cargo stay out of the public marker. In a small world other players may still infer who signaled. This slice does not identify donors publicly or reserve a repair for a particular crew.

Reproduce the matched browser runs with `npm.cmd run world:preview:campaign -- --signal --capture` and `npm.cmd run world:preview:campaign -- --signal --sell`. Both use reduced motion, keyboard at 1120 × 760, touch at 390 × 844, fresh synthetic profiles and disposable local D1. Duplicate callbacks and stale replays leave one journal row per tide and one payout. The scene capture is `outputs/canonical-campaign/reedbank-tow-signal.png`. Original procedural daymark geometry is in `world/coast-mesh.js`, its state binding in `world/coast-camera.js`, and the companion pictogram in `world/regional-instrument.js`. The new geometry is batched with the existing village mesh and has no animation loop.

The run validated a D1 snapshot with the diamond raised. The 121 persistent-world, eight private-preview and 48 match tests passed. The private Worker built locally. The separate timed recovery rehearsal restored the original charter and paid world to empty D1, rejected seven invalid or occupied restore cases, and rolled back an interrupted write.

These are scripted independent captains. Unaided discovery by two people, physical-phone legibility, and a real hosted clock remain unmeasured.

## Rillwater after the first race

On the 153-tile local frontier, a mill owner can hold both marked entrances for an entire 48-tide episode. The routes around them still matter. A late captain can land at the western bank H16, cut the river supply chain, or post a watch and keep earning elsewhere. A watch ties up the captain’s one defended post and gives up the harvest bonus. The matched runs supported keeping the existing rules and geography.

**Method.** `npm.cmd run world:frontier:campaign` runs 144 deterministic episodes and prints the paired ranges. Add `-- --json` for individual records. Each starts with NPCs, founds both merchant charters at Merehaven, gives the incumbent a real head start, and settles 48 more tides with both active. Founding tides were 4/11, 17/30, 26/42 and 31/50. The last phase was held back from development of the land and watch policies. All policies see only their charter view, public titles, adjacency and the forecast. The same conditions run with reversed filing order. These are four fixed phases and related counterfactuals, not independent random samples.

River and high-road plans prefer their authored approach. Mixed play values nearby producers and a cut that disconnects the mill, and can save a tide to afford the full three-crew challenge. The fixed blockade posts its watch at the mill and takes both entrances. The patrol instead watches Hook Weir when it feeds the mill, and spends real expeditions attacking opponents’ exposed supply links. Three matched controls change the late captain’s choices: spend immediately on an affordable alternative, watch a threatened bank, or use idle watched tides to book finite salt loads. Freight costs two per load. There is no fixture income, starting land or bonus defender.

| Final phase, 48 contested tides | Result |
| --- | --- |
| River incumbent, high-road challenger | The incumbent held the mill for all 48. The challenger still worked a supplied producer in all nine local surges. |
| High-road incumbent, river challenger | The late captain held the mill for 34–38 tides, depending on filing order. The incumbent held it for eight. Some tides had no owner. |
| Blockade, mixed challenger | Buying other affordable land immediately yielded zero mill tides. Saving for the cut yielded 43 mill tides and 11 spendable grain receipts. Across all four phases the corresponding ranges were zero versus 34–43 mill tides. |
| Patrol, mixed challenger | Without a bank watch, the challenger spent 34–39 consecutive tides without supplied land. Watching its vulnerable bank kept a supplied foothold for all 48. The patrol still held the mill for 46 tides. |
| Patrol, guarded challenger also carrying freight | The incumbent held both named entrances for all 48 tides. The challenger still held the mill for 31, made 12 deliveries worth 30 credits, and spent 24 on the loads. One sale settled during a local surge. |

A mill tide counts title. A grain receipt requires an actual marginal store after production, upkeep and the treasury cap. Supplied land excludes disconnected titles. A working surge counts an actual increase in service seals during a local surge. The freight control changes spending, action timing and later titles together. The observations do not establish that each credit buys a particular holding or that these are optimal policies.

**Chrome proof.** Run `npm.cmd run world:frontier:check -- --campaign`, then `npm.cmd run world:frontier:check -- --campaign --patrol`. The keyboard incumbent and 390 px touch challenger found their charters from the regular local entry page and filed through the map and logbook. Both profiles closed with the three-crew Hook order sealed. Restarting SQLite and reopening the two profiles restored the order only to its owner. With the mill watched, the entrant cut Hook at T14 and took the mill under shelter during the T17 surge. The incumbent countercut at T18. The western bank reconnected the mill and earned another receipt at T19 while the incumbent owned both named entrances. With Hook watched, a three-crew patrol failed against the entrant's posted bank at T15. The incumbent recovered Willow Causeway at T20. After another cold return the entrant kept the bank, paid two for barge freight and received five at T24.

The two phone-width game captures are `outputs/rillwater-campaign/tide-17-mill.png` and `outputs/rillwater-campaign/tide-15-bank-watch.png`. No artwork changed. Both fixtures close their browser/server and remove the temporary SQLite directory. The independent 120-tile Worker/D1 rehearsal still passed through T24. The 122 persistent-world tests include the new campaign control and refusal to open canonical storage under the frontier binding or vice versa. All 48 match tests passed.

**Open risk.** A player who repeatedly challenges the watched river head can be isolated for most of an episode. Two scripted profiles establish the counterplay is executable. The next human playtest should observe whether a late captain recognizes a threatened western bank and chooses to defend it before spending another expedition. The frontier remains a local SQLite option. These runs do not measure a physical phone, a human coalition or hosted frontier scheduling.

## Reading a single western supply connection

At baseline `d3add48`, selecting a threatened H16 could say “Supplies 1 more.” The captain had to infer which holding that meant. On the local Rillwater frontier, inspecting H17 now shows two tally stakes and a cord to H16. **Trace to H16** selects the upstream holding and its existing watch action. At H16 the captain can trace back downstream. A severed connection has separated rope ends and a map caption. **Survey** opens a priced landing draft when a legal, affordable one-tile crossing could reconnect the holding. An occupied crossing can resist that landing.

The server already gives the captain its supplied holdings, reachable landings and the effect of losing a threatened tile. Only that private view, public terrain and settled events drive the display. A second working supply path removes the single-connection reading. Cord geometry is built on selection or a change in the depicted path, includes no idle animation, and is separate from tile picking. Mouse review exposed a card covering the other stake at desktop width; it now docks on the opposite side when there is space. Unnamed frontier bank receipts include the hex address and whether the new land is supplied.

| Matched local browser scenario | Tide-15 outcome |
| --- | --- |
| Leave harvest in place | A three-crew raid took H16. H17 stayed owned but lost supply. The separate landing on G18 succeeded and was also isolated. The app offered a five-store survey at I17, Hook Weir, while H16 had capture respite. Inspecting the proposed challenge left the order book and stores alone. |
| Post the watch at H16 | The same raid met guard three and the tie held. H17 and the successful G18 landing stayed supplied. Moving the watch kept the expedition to G18 on file. |

The two charters used separate Chrome contexts and the standard loopback frontier server with disposable SQLite. At the decision point, the defender’s entire state response was identical before and after the rival filed the raid. Posting the watch and inspecting the line did not change the rival’s response. No forecast of an intended attack appears. After stopping the server and closing both profiles, each reopened on the same world. The phone chart still showed the correct line, watch or priced challenge after intentionally losing WebGL. Keyboard input on the SVG inspector filled the five-store three-crew challenge or changed the existing watch as appropriate.

Reproduce with `npm.cmd run world:frontier:check -- --bank-line` and `npm.cmd run world:frontier:check -- --bank-line --unwatched`. The new engine-view regression also establishes an independent supply path, checks that the vulnerable marker disappears, then successfully reconnects a different fixture by taking the offered crossing. The 144-episode frontier comparison, 123 persistent-world tests, 48 match tests, canonical four-region Worker/D1 campaign and both local Worker builds passed. An exploratory Chrome launch timed out waiting for the 3D chart; subsequent matched cold runs passed. The timeout cause was not established.

The desktop decision and matched 390 px results are `outputs/rillwater-supply/western-cord.png`, `watch-held.png` and `cord-broken.png`. Original procedural stake and cord artwork is in `world/coast-mesh.js`; `world/coast-camera.js` binds the model to the chart. The SVG and text alternative uses the same reading in `world/supply-line.js`. The cue covers frontier connections and immediate crossings. Human interpretation and physical-phone readability remain open. No game rule, chart geometry or save schema changed.

## Starting charters and the first productive return

The canonical 120-tile coast was run for 48 tides under three captain policies, with both charter starts at port 0 and both resident NPCs active. Each pair shared the same calendar, tie-breaking seed and policy. The founder kept the normal capital, estate and six stores. The merchant kept the normal four stores and public mooring. Both filed for eight opening tides and sixteen more, left standing policy in force for eight unattended tides, reopened serialized state, then played sixteen further tides. Advance the coast by 0, 11 or 23 tides before founding to reproduce the three conditions. Normal charter seat allocation still applies in contests.

| Policy | Result after 48 tides over the three starts |
| --- | --- |
| Hold land | Crowns retained 3–7 supplied holdings. Merchants earned 6–7 distinct claims and retained 1–2 supplied holdings. Neither policy booked regional freight. |
| Carry freight | Within each pair the late action mix, paid regional routes and gross regional receipts matched. Gross credits were 9, 10 and 12 in calendar order. Both also delivered relief packets: five per merchant and five to six per crown. In the final sixteen tides each filed on two to four tides. Four to seven of the 12–14 tides without a new filing already had cargo underway. The crown still had its two founding holdings. |
| Seek a supplied foothold, work freight and take an earned berth | Crowns finished with 3–8 supplied holdings, 26–40 gross regional credits and three berth awards. Merchants finished with 1–2 supplied holdings, 29–36 gross credits and two or three awards. Both chose land and freight after returning in every pair. |

Gross counts settled regional sales and deliveries before loading, draws or berth costs. The diagnostic separately reports relief deliveries, distinct tiles claimed and supply across all four checkpoints. Earnings are not take-home profit. These are scripted policies on one chart. A tide without a new order can include active freight; the harness reports waits with cargo underway separately. The runs show openings can cross over and still lead to materially different holdings; they do not establish preferred human careers or economic parity.

In the original two-profile Worker rehearsal at T9, Willow Ward had gained and supplied Alder Weald while away and got no map bearing. Lantern Packet reopened on its T8 sale, even though its salt had since cured fish and earned a berth application. On return the map now selects the supplied parcel with its ordinary watch control, or the delivery desk with an optional **Visit earned berth** action when a recent stamp opens applications. A fresh stamp can lead directly to the loft when there is no new delivery receipt. A regression run caught an earlier version displacing the receipt for a formerly stranded barge; the existing receipt now stays first. Loss and cut-off bearings retain priority. The fishery terms identify the owner's processed good in both views. The cues read existing personal checkpoint, receipt and stamp fields. There is no new persisted field, model, draw loop or simulation rule.

Run `node world/charter-careers.mjs` for all eighteen rows. Run `npm.cmd run world:preview:campaign -- --careers --capture` for the browser comparison. Two disposable local accounts filed from the landing page, closed Chrome and the Worker, then reopened the same D1 state at T9. The desktop captain moved the watch by keyboard. At 390 px the other captain tapped Apply and won a four-tide public berth at T10, paying one credit and opening the legal approach to Marsh Fell. The independent charter's complete response stayed identical after each private decision. Duplicate local wakes advanced 5/0 and 1/0 tides, with zero extra ticks on replay. Both profiles used reduced motion. The existing storm-delayed barge rehearsal also passed after the receipt-priority correction, alongside 123 world tests, eight preview tests and the local Worker build. Captures are `outputs/charter-careers/supplied-landing.png` and `outputs/charter-careers/earned-berth.png`. Actual human choice, physical phone handling and hosted timing remain unmeasured.

## Two real markets for a Rainward coil

With a commission on the loom, open the strategic chart and select **Trace raincord**. Choose Alder Rope Stage or Marsh Net Loft to sight a single course over the actual modeled terrain. The source marker names the crossing and opens the loom's matching dispatch control. Filing still requires the separate order button. The logbook uses the same quotes and source control without WebGL.

Alder pays two credits per coil and reserves space on its two-place ferry rack. The trace shows the flood chute at high boarding water and the slower reed ferries otherwise; the provisioned footpath remains on its existing ticket. Marsh pays one credit for a single coil and can earn a stamp when its net actually fishes. A booked or drying frame, full rack, an unfinished commission and insufficient credit headroom are named at the affected outlet. These quotes use the captain's existing private commission and public market state. Neither reviewing the chart nor another captain's unprocessed filing reserves space.

Reproduce with `npm.cmd run world:preview:campaign -- --cord-trace --capture`. Two independent local accounts commissioned hand-laid coils at Crownleaf and Sedge. At T5 both could sail for Alder (T7, two credits) or Marsh (T8, one credit plus the opportunity for a fishery stamp). Both inspected the Marsh course. The first captain filed by keyboard, closed both profiles and the local Worker, then recovered the sealed order. Once the net boat boarded at T6, the other captain saw the frame booked, traced the high-water chute at 390 px and filed from the no-WebGL ledger. Both deliveries settled at T8, one credit for the net and two for the hawser. The public rack and frame agreed across profiles. Concurrent local wakes advanced two and zero tides and replay preserved the D1 row. Capture files are `outputs/raincord-chart/crownleaf-to-marsh.png` and `outputs/raincord-chart/sedge-to-alder.png`.

A separate two-captain browser run followed a dust-delayed Ochre salt caravan through Red Notch to its actual T10 sale for four credits and an Arctic pitch shipment to Marsh for two credits on T15. Each captain saw only their own freight. The rule/view test also follows a double coil through low boarding water via the reed ferries, checks the one-coil limit at Marsh, and verifies the quoted T11 arrival and four-credit payment. The chart compares existing Rainward outlets; other goods retain their actual destinations and existing route surveys. A full ferry rack, occupied net frame or empty purse may leave only one workable option. The 390 px source and recipient controls were at least 44 px tall and did not overlap. The desktop renderer recorded zero additional draws over 450 ms with the trace open and reduced motion enabled. Testing used scripted local Chrome and phone emulation.

## Weekend recovery on the canonical private-world adapter

Run `npm.cmd run world:preview:campaign -- --weekend` on Windows. Two disposable local accounts file through Chrome. At T19, Willow Ward has filed a landing, Lantern Packet has a loaded Rose Steps barge, Reedbank has received two paid lots and has five rack spaces and a towpath storm is forecast for T21. The browser and gateway close. The test restores the same archive into separate empty local D1 databases and injects time at the normal six-hour tide length.

| Gap from T19 | Overlapping timer callbacks and follow-up | First returning captain's state responses | Account selection to playable 3D tide |
| --- | --- | --- | --- |
| 72 hours (12 tides) | 12 + 0; 1.36 s wall | 200 at T31, 589 ms | 1.14 s desktop; second captain 0.68 s at 390 px |
| 13 days 6 hours (53 tides) | 24 + 24 concurrently, then 5; 3.92 s wall | 202 at T43 and T67, then 200 at T72, 1.11 s | 1.20 s desktop; second captain 0.69 s at 390 px |

The reference advanced the adapter one deadline at a time for 54 tides (median 183 ms, p95 201 ms per local timer call). The test observed four towpath holds, one settlement at T26, a replenishment at Rose Steps, and two League cutter departures. Each recovered world matched the full serialized simulation, every durable tide record, the account-link table and both charter/checkpoint rows. Revision counters count transactions, so their values depend on batch size. Replaying the same or an earlier cutoff left the entire archive digest unchanged. One millisecond before the next deadline nothing advanced; at the deadline T73 settled once and again matched the reference.

The first visitor after 53 missed tides automatically retried the two partial responses. The second visitor received the settled tide in one request. A stale filing during a separate 41-tide backlog returned 409, advanced at most the existing first batch and left 17 tides for a wake. A stale filing after recovery also returned 409. Both branches matched the reference. The private return briefing retained its T19 checkpoint and its existing 32-tide detailed history window (T41–72); earlier tide records remained in D1.

Measurements are from a bounded run of local Windows Chrome and Miniflare, with synthetic accounts, no other test workload launched in parallel, and fresh browser contexts. Timer wall time includes the local Node-to-D1 bridge and overlapping calls; browser timings use the Worker fetch path and start at the local account choice. They are different paths. The 24-tide bound cleared both backlogs without a rules or runtime change. For isolation, run `npm.cmd run world:preview:isolation` to exercise an absent binding, a multiplayer binding and a mixed schema. Actual hosted wake delivery, retry frequency, production CPU limits and Google consent were outside this rehearsal.

## Tern Spice Gardens from the beach to the wood

The before view at tide 4 showed a small square of grain in a flat yellow hex beside an equally straight green pine stand. The quay, estate and hamlet read as separate counters. The revised close view joins Hearth Quay, the planted beds and Cairn Roads with a turning cart lane. Low shrubs carry the edge of Alder Weald toward the plot. The six curved planting strips leave space for a barrow at the row ends; a short dry-stone wall follows the beds. Along the unbuilt shore, shallow coves and damp shingle lead down through sparse reeds. The strategic silhouette still reads as the original headland, pier and lighthouse. The existing HomeGrown references (ThinMatrix devlog WTUB5HXJs94, previously reviewed at 5:08, 8:34 and 13:43) informed the grouped detail and quiet open ground. All new pigments and forms were authored procedurally for Crownreach.

The soil wash samples shared world coordinates across 11 nearby parcels. Geometry and vertex color are baked at mesh construction using the existing lights and materials. The working quay keeps its face, the chart and ownership still use the original hexes, and the intertidal apron uses the existing non-pickable shallows mesh. The shoreline and furrows remain deliberately faceted at close zoom. The extra detail costs 2,521 coastal ground triangles (92,823 to 95,344) and 194 shallow-water triangles (608 to 802). Draw calls stayed at 22 close, 69 wide and 18 phone. Near the garden the camera submitted 52,591 coastal ground triangles across four chunks, up from 50,070. The overview used all nine chunks.

Reproduce from the project root with `node world/tern-shore-browser.mjs --before`, then `node world/tern-shore-browser.mjs`. The fixture loads the original mesh from local Git commit 07b5649 for the first run. Both runs found Willow Ward through the normal local account entry, froze T4, and compared the recorded camera pose at 1120 × 760 and 390 × 844 with reduced motion. Mouse and touch each picked estate 36 and its two selection rings. Both runs plotted tile 9, and the server accepted the landing order for tile 9. With chunk culling toggled on and off, all three poses yielded identical visible pixels. Seven warmed render/readback samples gave median close times of 0.4/0.5 ms, wide 0.5/0.5 ms and phone 0.8/0.6 ms before/after in local desktop Chrome. These short samples are sensitive to driver and readback variability; the added geometry is the reproducible cost. Phone results cover emulation.

The local captures and per-pose metrics are in `outputs/tern-shore/`. The original art source to back up is `world/coast-mesh.js`. It uses the existing geography in `public/great-chart.js`, the existing Three.js dependency and the existing camera/lighting in `world/coast-camera.js`. No external textures or models were introduced. For the full-chart culling test run `node world/coast-scale-browser.mjs --terrain-check`; its monolithic reference now builds the same current artwork in one uncullable batch, while the historic benchmark remains pinned to its original mesh.

The final 120-tile sweep checked ten camera positions on each device profile (683 desktop rays and 630 touch rays). Culling omitted zero pixels; both freight crews remained active, and the test shipment arrived at T73. All 124 world tests, eight Worker/D1 tests and 48 legacy match tests passed. The canonical two-account browser campaign replayed cold deadlines without duplicate settlement and completed its salt and cord deliveries.

## Following the first rose-salt voyage

The first signed-out sale on the packaged public Worker exposed a camera problem. At tides 5, 6, 7 and 8 the captain's cargo was at Rose Steps, Tamarisk Well, Sirocco Slip and Galehaven respectively. The close view stayed at Rose Steps through all four. The player saw the five-credit receipt beside the empty loading yard.

**Follow salt relay** is optional on a filed or loaded consignment. Its split green pennon and gold chevron identify the train, the lighter and the current shipment on the strategic chart. In close view the camera travels with the active carrier. The lighter unloads onto the receiving jetty, where the strapped bags remain visible for the paid tide. A captain browsing elsewhere can use **Visit paid landing** from a salt station. The logbook offers the same controls without WebGL. Following, leaving or visiting is a local view choice and files no order.

The matched Windows Chrome recordings start from separate empty profiles on the ordinary signed-out landing page. Each files Well & barge at Rose Steps with the same tide-4 order and advances the browser clock across the same four real deadlines. Both receive one sale for five credits. In the updated desktop run the camera visits all four locations; in 390 × 844 reduced-motion emulation the captain stays at chart scale across a tide, then returns to the current stop. The idle renderer submitted zero GL draws during a 700 ms sample. With WebGL disabled the same trip and receipt are available by keyboard. Closing at Sirocco Slip and reopening after the sale shows Galehaven. Reopening again keeps the settled save unchanged.

Reproduce from the checkout with `npm.cmd run build:sites`, then `node tests/first-voyage.mjs --film`, `--phone`, `--ledger` or `--away` (run each option separately). The baseline film used the public Worker built from `72871dd` with `--before --film`. Media is under `outputs/first-voyage/`: `before-rose-to-galehaven.webm`, `after-rose-to-galehaven.webm` and `after-phone-sale.png`. The scripted comparison checks camera, cargo, sale and recovery. It does not measure first-time human discovery or behavior on physical phone hardware.

All 22 regional trade, fishery and playtest assertions passed, together with the compiled public Worker/D1 integration test. The desktop clip is 9.6 seconds (230 captured frames); the baseline is 9.5 seconds (225). Browser dates were accelerated for both captures.

## Salt relay and Rillwater on a small screen

Windows Chrome 158 touch emulation exercised 320 × 568 and 375 × 667 CSS pixels in both orientations. Each run used a fresh disposable browser profile. Solo ran from the signed-out landing page in the packaged public Worker. Rillwater used its separate temporary SQLite world.

At revision `dc799e1`, rotating the Rose Steps ticket to 568 × 320 put the booking button's center at y=333. Moving the ticket beside the selected object, fitting it to the actual viewport and placing the bid and load terms on one row exposes the full 247 × 44 button, centered at y=231. All four inset corners hit the button. The previously selected barge control retained focus. A tap three CSS pixels outside the booking button left the order empty. The next deliberate touch filed the barge. Longer tickets can scroll within their own panel.

Rotating immediately after tapping **Rillwater Reach** could also reverse the pending approach and leave the overview active. Resizing now refits an explicitly requested overview and preserves a pending close destination. A tap six pixels inside the 133 × 44 chart entrance opened Merehaven. Rotation to 320 × 568 and a one-finger pan retained the selected harbour. The charter form stayed reachable; founding offered Hook Weir and High Coppice as distinct openings.

The salt rehearsal pinched the map, switched overview scales and backgrounded the real browser tab. One run hid the page during the final sailing animation; the other hid it during the approach to Sirocco Slip and crossed the next deadline while hidden. The latter still held a loaded barge on tide 7 until the tab returned. Each settled five credits once at Galehaven on tide 8 and reopening or refreshing kept the paid state. The existing 390 px reduced-motion check also recorded zero GL submissions in a 700 ms idle sample.

Reproduce with `npm.cmd run build:sites`, `node tests/touch-coast.mjs` and `node tests/touch-coast.mjs --film`. The film keeps the portrait camera while recording from the actual booking to the paid landing. The companion run exercises rotation during the voyage. Browser time advances the normal one-minute deadlines; visibility changes come from a real foreground/background tab switch. See `outputs/small-screen/touch-relay.webm`, `before-booking.png`, `landscape-booking.png` and `merehaven-entrance.png` in that directory.

**Physical-device follow-up** for a future authorized test build:

1. On a small iPhone in Safari, type a charter name with the software keyboard, dismiss it and rotate at Rose Steps with the browser bars expanded. Read both route ETAs and the load cost. Tap beside **Load rose salt**, then tap it once. Check that only the deliberate tap books the voyage.
2. Pinch with two fingers, lift one first, then pan beside the ticket. Check for a jumping camera or accidental selection. Lock the phone for one real tide while following the barge. On return, locate the craft or the Galehaven receipt and refresh once to check the balance.
3. In the isolated frontier, tap **Rillwater Reach** and immediately rotate during the approach. Check that Merehaven stays selected, the tide control clears the wordmark and the charter button clears the browser chrome, notch and home indicator. Repeat with larger system text.

One headless screenshot sampled 350 ms after rotation showed the ticket over a flat background. The later settled capture shows Rose Steps; the run completed its voyage. Check for a visible blank frame during actual device rotation. All 15 frontier, regional trade and packaged Worker/D1 tests passed. Native iOS Safari, OS suspension or process eviction, the software keyboard, safe-area insets and real finger accuracy remain physical-device gates.

## Tern Spice Gardens estate charter

From the canonical local coast at tide 4, a new crown chose between committing two crew to a neutral landing and spending five stores to open a parish granary. A second, initially landless charter filed for tile 35 in both branches. The measured rules comparison used harvest in both branches.

| Result | Expand | Build at Tern Spice Gardens |
| --- | ---: | ---: |
| Crown holdings / stores at T5 | 3 / 8 | 2 / 5 |
| Available Tern market lots after the T8 surge | 1 | 2 |
| Second captain's legal landing routes at T8 | 5 | 5 |
| Available Tern lots at T10 | 2 | 2 |

The granary bought one refill at T6 and issued a barrel at T8. Its benefit was timing during the surge. Development still uses the existing tide order and single crew. Direct chartering, the finished building, its private loading apron and the service receipt are presentation changes. The simulation and save format retain their existing semantics.

- `npm.cmd run world:test` includes the matched decision, a JSON rejoin with identical final state, competitor privacy, old worlds, invalid construction, capture and refit, third-tide purchasing and offline settlement.
- `node world/estate-browser.mjs` runs two fresh local worlds in Chrome. A player founds from the map, takes a two-crew landing in one world and files construction at 390 px in the other. A separate cookie identity uses the local game API for its own foothold. Each world closes, reopens from SQLite at T8 and verifies both accounts. The browser picks the physical granary, reads the reserve and current-tide service, and reopens the accessible Storehouses ledger with WebGL disabled. The camera probe only frames the photos and locates the land for touch input. Orders and outcomes come from the running game.
- `npm.cmd run test:sites` built the release Worker and passed its local D1 concurrency, restart, deadline and desktop smoke test.
- Fixed camera, same tide, reduced motion: `outputs/estate-charter/expansion-t8.png` and `outputs/estate-charter/parish-t8.png`. Node and Chrome used isolated, disposable local saves. Physical phone legibility and human preference between the two openings remain untested.

## Heather League at the Tern loading tide

The audit followed real paid moves from the canonical opening. After Tern Survey expanded through tiles 52 and 58, the League acquired Tern Spice Gardens. Rook Wharf founded at T18, landed at tile 35 on T19 and shipped a crate from Tern on T21. The public rack held one lot, the League had nine stores and the T22 forecast put the Western Fens under surge.

| T22, same starting state and merchant watch | Previous League policy | New-table League policy |
| --- | --- | --- |
| Tide order | Eight stores for three crew to raid the bank | Five stores to staff the parish at Tern |
| Settled public export rack | One lot | Two lots |
| League purse after settlement | Two stores | Six stores |
| Rook Wharf | Held the bank, five legal landing routes | Held the bank, five legal landing routes |

The new charter used its first barrel immediately. The original market reached two lots at T24. On a full rack the League still raided. Another real loading tide, T28, had the same one lot and nine-store purse with a clear forecast. The market refilled normally and the League kept its crew. A controlled five-store purse also declined the charter, preserving a store for the first refill as part of the League's investment decision.

The League does not read the merchant's sealed book. Without Rook Wharf's watch, Pearl Company took the bank when the League withdrew from the raid. With a sheltered three-crew challenge, Rook could instead take the estate itself for five stores at the same cutoff, lose the bank to Pearl, and prevent construction. In the watch branch Rook's funded freight arrived on T24 for two standing. This is a contested opening with an earlier market lot; it does not establish how often human players will supply the opportunity.

- Run `node --test world/league-estate.test.mjs` for four comparisons, including old-save behavior, deterministic replay from a serialized T21, private reserves and a failed charter after capture.
- Run `node world/league-estate-browser.mjs` for the local Chrome rehearsal. A disposable loopback world plays the setup to T18. The browser charters at the quay, files the landing, posts the watch, and returns after a cold SQLite restart. The freight order uses that captain’s normal local order endpoint. The finished granary and its public export rack are visible; its private reserve and grant are absent from the merchant's view. The camera probe frames the real parcel for the capture. See `outputs/league-estate/heather-tern-t22.png`.
- `npm.cmd run world:test` passed all 129 tests. All eight local Worker/D1 preview regressions and the local release build also passed. This slice reuses the existing granary mesh and drawings. The only new visual is the parcel’s public opening and stock text.

## Packaged phone rotation and graphics recovery

On the package built at `8eb3e9d`, Chrome's compositor emitted a teal-only map beneath the Rose Steps ticket. A strip of successive compositor frames shows the ticket, exposed map background, and redrawn salt yard. The canvas element, selected object and WebGL context survived the rotations. The resize observer had reassigned both canvas dimensions and yielded before the scene drew. In a separate forced loss test the ledger completed the sale, but a restored WebGL context left the 3D coast unavailable.

The new renderer keeps the previous map at its original aspect ratio until it can resize the drawing buffer and submit the reprojected scene in one frame. It cancels map gestures that span two layouts. After a temporary WebGL loss the ledger keeps focus and orders; an explicit **Return to 3D coast** resumes the existing scene when graphics are available again.

| Packaged local Chrome 158, reduced motion | Original flat frames / sampled frames | Fixed flat frames / sampled frames | Dimension writes that yielded before redraw, original → fixed |
| --- | ---: | ---: | ---: |
| Native speed, emulated device pixel ratio 2 | 4 / 16 | 0 / 16 | 10 → 0 |
| 4× CPU throttling, emulated device pixel ratio 1 | 5 / 20 | 0 / 21 | 10 → 0 |

Each run swapped 375 × 667 and 667 × 375 at close and strategic zoom, rotated a real background tab, returned to it, and rotated once more. The counts use Chrome's sampled compositor frames during five foreground swaps; the hidden-tab check measured drawing separately. The classifier counts samples of the actual shaded map backing in the central band. On Windows, ANGLE used a GeForce RTX 4070 SUPER via Direct3D 11 in both profiles. Each fixed run had zero extra draws over 750 ms of settled foreground idle and zero over a 350 ms hidden interval. The last presented scene may be cropped briefly while the new aspect ratio settles.

The packaged solo player booked a barge through the ledger with its WebGL context deliberately lost, returned to the same selected Rose Steps order, and received five credits on tide 8. The restored map ignored a held finger released across rotation, then picked the correct home harbour on a fresh landscape tap. Keyboard focus stayed in the ledger when graphics returned. The capture follows the actual ledger booking back to the map and paid delivery. These are Chromium emulation and local persistence checks. On a physical phone, repeat with browser bars expanded, rotate with a finger down, and return after an OS background suspension.

Reproduce with `npm.cmd run build:sites`, `node tests/rotation-frames.mjs` and `node tests/rotation-frames.mjs --constrained --film`. The `--observe` switch records a baseline against an older local package. The existing touch voyage and Rillwater entrance browser regression also passed, along with all 15 frontier, regional-trade and playtest checks. The four measured runs, matched constrained contact sheets and the 4.3-second gameplay capture are in `outputs/rotation-recovery/`.


## Local harbour register

- Launch and permissions are documented in [world/catalog/README.md](world/catalog/README.md). Five existing goods/building definitions, nine original marks, six mesh specimens. Four catalog tests, 132 world tests and eight private-preview tests passed. The production-shaped Sites bundle built locally. The editor is served only by the explicit loopback catalog launcher.
- `node world/catalog/browser.mjs` exercised two isolated Chrome sessions, draft and confirmation controls, a custom structure, and real chart orders. “Sunpan salt” and its crystal mark appeared on the counter and the same captain’s private cargo. The new edition charged three provisions on pickup and paid five credits on sale. Both original and later worlds reopened with their own captains and prices. A draft with the same model in both stages failed. Retirement removed the custom structure from the next edition and preserved it in the previous ledger. A control captain could not retrieve drafts, the editor or write endpoints.
- Reedbank’s two specimens contain 342 and 475 triangles tagged to the actual estate tile. The editor uses one orthographic angle across the library. Captures are in `outputs/harbour-register/`: `reedbank-patterns.png`, `salt-edition.png`, `sunpan-stall.png`, and `sunpan-cargo.png`. The optional ThinMatrix upgrade-icon, shop and farmers’ market videos were unavailable for a fresh frame review in this pass.
- The browser rehearsal caught an initial editor input race and a browser preconnection that could hold a fixture shutdown open. The form waits for its edition before accepting edits. On shutdown the isolated launcher closes its own connections. Reopening a different named world uses a different charter cookie.
- Next physical interaction check: at the current close zoom, tap the roof, corners, loading apron and full ground footprint of the Reedbank loft while a loading unit crosses the near edge; then select that unit and the neighboring tile. Repeat with keyboard and at 390 px. Record the chosen object, wrong selections and actual silhouette overlaps. Diagnose hit testing separately from physical crowding before considering larger tiles. Robert’s [Nova Fall footprint-selection precedent](https://github.com/Valorith/Nova-Fall/commit/81f4eea1031b33e15a0c9e4966338608c73cf8df) gives a concrete comparison. The local follow-up is recorded below. Physical-phone coverage remains open.


## Does Reedbank need bigger hexes?

We retained the canonical geography, prop positions and picking rules. On a 390 × 844 viewport, the normal quay camera cut off 44% of the moored lighter's projected width. At the original scale all five loft samples, including the exposed floor edges and loading apron, already opened the right estate. The release change fits the hull and the uphill building when a developed Reedbank district is selected in a narrow viewport. There is no new per-frame geometry or raycast. Manual zoom remains available.

Two isolated local Worker/D1 captains sold freight and paid for the drying floor and loft. Both saw the level-two building after a cold restart at T14. For the moving-target comparison, desktop mouse (1120 × 760) and touch emulation (390 × 844) then followed the **same captain's T18 barge**. This controlled for the finite buyer's purse. Two captains selling on the same tide can legitimately produce one waiting cargo. Both original identities and the paid sale survived the T19 restart. Repeated clock callbacks advanced one tide and then zero in both restart checks.

| Actual input, successes / attempts | Original desktop | Current desktop | Original phone | Current phone |
|---|---:|---:|---:|---:|
| Close: roof, floor, two floor edges, apron | 5/5 | 5/5 | 5/5 | 5/5 |
| Adjacent Brass Downs parcel and public jetty | 2/2 | 2/2 | 2/2 | 2/2 |
| Town approach seam, aiming for smokehouse | 1/1 | 1/1 | 1/1 | 0/1 |
| Full chart: direct object/parcel selection | 1/3 | 1/3 | 1/3 | 1/3 |
| Sailing hull and lifted sack during movement | 2/2 | 2/2 | 2/2 | 2/2 |
| Moored hull centre, bow, delivered bales, towpath crossing | 4/4 | 4/4 | 3/4 | 4/4 |
| Cold-reopened loft | 1/1 | 1/1 | 1/1 | 1/1 |

The revised phone seam tap selected Galehaven land (tile 8). Tapping the jetty opened the smokehouse. At full-world zoom, both loft coordinates activated the **Pearl Narrows** button and opened the right district on every trial. The jetty remained directly selectable. The keyboard visit from the quay to Amber Dye Gardens and canvas arrow selection both worked on each viewport. These are aimed mouse/touch coordinates, not a human success rate. The moving sack sample intersected both sack and hull and opened the shared shipment destination. The neighbor trial used real Brass Downs. A second granary did not occupy that parcel in this campaign.

| T18 camera / mooring | Projected boat x-range on 390 px | Width clipped | Bow tap x | Berth-to-jetty centre offset |
|---|---:|---:|---:|---:|
| Original | −45…56 px | 44% | −42 px, unreachable | 0.58 world units |
| Trial mooring closer to jetty | −7…93 px | 7% | −5 px, unreachable | 0.38 |
| Accepted portrait framing | 21…101 px | 0% | 23 px, selected | 0.58 |

Desktop retained the original 307…413 px hull span. Portrait traded some magnification (roughly 101 px of projected boat width became 80 px) for the full silhouette and space beside it. The measured problem occurred at the screen edge. We did not enlarge a tile, change its adjacency or add a larger-map fixture.

Reproduce from the Windows checkout with `node world/preview/canonical-campaign.mjs --busy-ward --capture`. Add `--original-view` to compare the camera from commit `7984dff`. For the rejected staging trial add `--original-view --handoff-only --dock-trial`. Test-only instrumentation projects authored coordinates and observes the result of actual pointer events. The fixtures use normal orders and disposable local D1. See `outputs/busy-ward/original/paid-quay-phone.png` and `outputs/busy-ward/current/paid-quay-phone.png` for the same sale, with the normal desktop quay and both strategic views under `current`. No new art assets. Physical finger accuracy and hardware Safari remain unverified.

Regression run at this checkpoint passed all 132 world, four catalog, and eight private-preview tests. The catalog browser sale and retirement rehearsal passed, and the Sites Worker built locally.

## Register a curing freight contract

Run `node world/catalog/browser.mjs --freight` from the Windows checkout. The rehearsal uses separate owner and captain Chrome profiles, disposable SQLite coasts and a controlled local tide clock. The owner created Juniper cure, chose its mark, bound Rose Steps to Galehaven and activated the edition. At tide 4 the captain compared Rose's 4-credit bid with Fennec's ordinary 5-credit salt, then confirmed two stores for the sheltered route. The load reached the well at tide 6 and Sirocco Slip at tide 7. Closing and reopening the database preserved that captain and cargo. Retirement before arrival left the accepted edition intact. Galehaven paid 4 credits on tide 8. A second read left the account at 4, and on tide 9 the smokehouse cured one additional lot. A previously filed ordinary load in the original world still paid 5, and a fresh post-retirement coast had no Juniper offering.

The engine tests cover two simultaneous tenders for one Fennec load, no charge to the losing captain, unchanged observer state before resolution, an actual sale of 2 when the purse holds only 2, and validation of the available pan, outlet, cargo model, bid limits and exclusive contract. Local checks passed 132 world tests, eight Worker/D1 preview tests, and six catalog tests. Both catalog browser rehearsals passed and the Sites Worker built locally. The contract is enabled through the local register only. Physical phones, hosted catalog authorization and hosted catalog storage were outside this check.

Images from the new-definition flow are in `outputs/catalog-freight/`: `juniper-contract.png`, `juniper-booking.png`, `juniper-in-transit.png`, and `juniper-sale.png`.

## A registered building on the Amber Dye Gardens parcel

Reproduce with `node world/catalog/browser.mjs --works`. Two desktop Chrome profiles use separate local owner and captain sessions, three disposable SQLite coasts, and a test clock. The owner drafted Sailmakers’ Hall, chose the awning mark and the Amber Dye Gardens site, inspected the registered trestles and canvas hall, then activated the plan. The original coast kept its previous edition. The normal captain could neither activate the draft nor view the private register.

In the new coast, a Rose Steps sale at tide 8 funded a floor on estate tile 48. One store and one credit bought the trestles at tide 9, raising capacity from four racks to five. The roof remained unavailable until the second paid delivery. A Fennec load cleared at tide 13. The captain filed the roof from the selected tile, the owner retired the definition, and both browser pages and the SQLite server closed. After restart the same charter recovered its pending roof order. Tide 14 settled one store plus two credits and opened the seventh public rack (six beforehand, including the quay's separate growth). A further cold reopen showed the same completed building, five remaining credits, and no outstanding order. A fresh post-retirement world still offered the ordinary works.

Two equal-state engine races swapped the plans between bidders. The winning floor alone consumed its cost. The other captain could complete the winning pattern, with no claim to exclusive storage. Replaying the same pending bids produced identical game states. Separate checks rejected a second catalog binding, another tile, an invalid footprint or stage pair, forged stat fields, and mismatched upgrades. The register suite passed eight tests, the canonical world suite 132, and the preview adapter suite eight. The freight and original register browser rehearsals passed, and the Sites Worker built locally. The canonical two-profile browser rehearsal (`node world/preview/canonical-campaign.mjs --ward=2`) built the original clay-roof loft, restored it in a fresh local D1 database, and displayed its seven public racks in the ledger after graphics loss. Its overlapping callbacks settled once and replay settled zero tides. The custom catalog construction path was exercised locally in SQLite. Hosted catalog management, physical phones, and a second human builder were outside this rehearsal.

Captures in `outputs/catalog-works/` show the editor (`registered-parcel.png`), the settled trestles (`settled-trestles.png`), and the roof on the same parcel (`settled-canvas-hall.png`).

## Maker’s marks in the four-region world

Run `node world/catalog/browser.mjs --marks` for the local register and gameplay check. Earlier, pitch shared a plain barrel with storage, the ferry comparison used the hand-lay action for a completed hawser, and Reedbank's open drying floor used a keg on the region chart. The picker displayed a row of unlabeled drawings. The edition now uses one original item-mark registry, with labeled 26 px previews in three groups. All 17 button targets measured at least 44 × 44 CSS pixels. Keyboard selection and a 390 px editor viewport passed.

A historical local register initially offered pitch with its barrel. An owner selected the resin mark and renamed the item **Kiln-drawn pitch**. A captain in a fresh edition saw that mark at the White Reach yard, tendered for the lee cutter, and recovered the marked keg after the chart and SQLite server closed. Marsh Net Loft paid one credit at tide 8. The disclosed dayboard showed the real pitch, net and catch amounts with their separate marks. Its pitch mark measured 24 CSS pixels. The earlier world retained the barrel. A 390 px Crownleaf Loomhouse showed raw bast stock and the finished hawser. Losing the WebGL context left the bast stock visible in the accessible ledger. The works rehearsal checked the settled trestle and canvas roof marks. The suite checks historical mark IDs, unknown-reference fallback and rejection on draft writes, and a mark for every registered structure stage. No new item definitions or trade outputs were seeded.

Evidence is in `outputs/workshop-marks/makers-marks.png` (actual picker), `pitch-and-net-loft.png` (paid delivery), and `crownleaf-loom-phone.png` (390 px Chrome). Local regression totals were 132 world, eight preview, and nine catalog tests. The original register, custom freight, and two-stage construction browser rehearsals passed. The Sites Worker built locally; its signed-out ledger playthrough (`node tests/first-voyage.mjs --counter --ledger`) cleared an ordinary five-credit sale on tide 8 after cold return with zero shared writes. These checks establish rendering and interaction in Chromium. Recognition by unaided human players and tests on physical phones are still open.

### Booking at Blue Gate and Crownleaf

From the Windows checkout run `node world/catalog/browser.mjs --routes` to rehearse two free merchants with separate Chrome sessions and disposable SQLite storage. The two screenshots in `outputs/regional-bookings/` show the same tide and 390 × 844 viewport at the modeled crossing and loom.

| Work offered at tide 5 | What the captain reviews | What settled at tide 8 |
| --- | --- | --- |
| Cairnwick pitch via Blue Gate | One store for runners, firm crossing, two shared loft berths. The lee cutter uses a crew berth and takes a different course. | One keg arrived and the sled captain earned two credits. |
| One Crownleaf coil | The Alder rack offers two credits for a ferry hawser. The Marsh frame offers one credit and uses the coil for a fishing net. | The captain chose Marsh and earned one credit. |

Opening the booking slip files nothing. Escape returns focus to the route control. Sealing checks the current captain's chart and submits the reviewed tide to the normal orders endpoint. On tide 15 the sled quoted tide 18, ahead of the cutter at 19. At the next forecast the sled quoted tide 24 and the cutter tide 20. Confirming the stale sled offer from the ledger produced zero order submissions. Shared stock and berths are still allocated at pickup under the existing turn rules.

The rehearsal rotates the open Rainward slip to 844 × 390, seals by touch, closes both charts and restarts the local server before pickup. After settlement it restarts again and opens the captain's receipt in the keyboard ledger with WebGL lost. Each receiving works keeps one most recent paid slip per captain, including across a subsequent commission. Older saves can display a surviving delivery receipt immediately. Historic payments already overwritten in an older save cannot be reconstructed.

For the quote, pinned-edition and receipt regressions run `npm.cmd run world:catalog:test`. The existing `world:test` and `world:preview:test` commands cover the economies and local Worker/D1 restore. These checks use browser emulation and synthetic local worlds. Physical-phone touch and live hosted latency remain unmeasured.

The local run passed 12 catalog tests, 132 world tests and eight Worker/D1 preview tests. The separate real-time Heron Sill browser run landed the porter on tide 14 and the canoe on tide 15, then used a delivered hawser to reopen Alder on tide 17 instead of 20. The packaged solo Rose Steps regression paid five on tide 8, and the historical maker-mark rehearsal delivered a cutter keg for one credit.

### From a Rainward parcel to its buyer

At the commissioning loom, select the stamped coil to inspect your lot. Workshop bast is listed separately. Choose Alder or Marsh to trace the passage and review the existing booking slip. Back or Escape leaves the commission at the workshop. Only the seal files a tender. Once collected, the manifest travels with the load and shows its recipient and arrival tide. Alder's public rack and the Marsh net frame continue to use their existing settlement rules.

Run `node world/catalog/browser.mjs --parcel` for a disposable two-captain Chrome rehearsal. Both captains commissioned one coil and tendered it to Marsh. Crownleaf loaded at tide 6. Sedge kept its coil, saw the occupied frame and chose the flood chute to Alder. After a cold server restart at tide 7, the Crownleaf captain inspected the net boat at Kingfisher Bend on the 3D map and then in the graphics-loss ledger. Tide 8 paid one credit at Marsh and two at Alder. The receiving rack held one hawser. The test checks Escape and focus, touch targets, both pending tenders, both deliveries, and the separate cargo quantities in the two private charters.

In a pre-fishery world, the parcel shows only Alder. Historical worlds without a published register use the original coil mark and name. A pinned edition supplies its own raincord name and mark. The manifest reads the existing commission, cargo and destination state and needs no save migration.

Two 390 px captures from the rehearsal are in `outputs/loom-parcel/workshop-outlets.png` (Sedge after the missed pickup) and `outputs/loom-parcel/net-boat-manifest.png` (Crownleaf's actual cargo after restart). Physical-phone ergonomics remain a separate check.

### Surveying a granary plot

Open **Harbour bearings → Survey granary sites**. The plot selector visits holdings that the server quotes for this charter. It also lists the captain's existing works when occupied. The four stakes and survey cord mark the building and its loading deck. Browsing sites does not file an order. The five-store build uses one tide order, rechecks title, supply and funds at settlement, and installs one crew. Moving that crew forfeits its old stock. Vacant walls still cost three stores to refit.

Reproduce with `node world/catalog/browser.mjs --plots`. Two independent captains played two disposable copies of the canonical coast. In both, Hearth acquired Alder Downs at tide 5, the new merchant landed on the western approach and took Tern at tide 8. The pending granary survived a cold SQLite restart with its price unspent. The rival saw the building only after it settled and could not inspect its stock.

| First captain's site | Tide 15 surge at Tern | Keeper's reserve / total seals |
| --- | --- | --- |
| Hearth Quay, D3 | The protected crown reserve had no linked crop at the late captain's Tern holding. | 1 barrel / 3 seals |
| Alder Downs, C3 | The parish issued a barrel to its neighbour's flooded crop two land steps away. | 0 barrels / 4 seals |

At tide 15 the entrant still had four legal routes. In both branches the entrant filed a five-store parish charter on Tern and installed its own crew there on tide 16. The trial uses real costs, weather, capture and service rules. It demonstrates one tradeoff across these two sites. The granary uses its registered `estate-granary` model for occupied and vacant works. Reedbank retains its separate floor and roof progression. The survey adds no save fields, new stage or catalog migration.

The original survey geometry and shared building transform are in `world/coast-mesh.js`. Hearth uses its south yard and Alder uses the clearing behind its orchard. The local captures in `outputs/granary-plots/` pair the private survey and accepted building at each site. The Hearth views use 1040 × 720, the Downs views 390 × 844. The run covers desktop Chrome, emulated touch and keyboard, and separate profiles. Physical-device ergonomics and visual clearance at every possible plot on the full chart remain unverified.


### Watching Reedbank go up

Run `node world/catalog/browser.mjs --raising` from the checkout. Two independent local Chrome profiles found merchant charters. Reedbank Joiners sold Rose salt, selected Amber Dye Gardens by keyboard and tendered the drying floor for one store and one credit. Only its chart showed the survey stakes. Fen Wharf tapped the same site on a 390 × 844 chart and saw its ordinary headrig until the next tide. The neighbour’s server response was identical before and after the private tender.

At tide 9 both charts showed nine boards laid from the handcart onto the stone feet. The yard had five public racks. A second paid salt load increased the underlying quay capacity. At tide 14 the two-credit, one-store roof order raised the loft over the same floor, bringing the total to seven. The permanent shutters, loading end, ridge vent and pennant identify the working loft. Stock on the racks still comes from the market. The original geometry, including the survey, carpenter’s shear legs and sling, lives in `world/coast-mesh.js`. The event gate and staging live in `world/coast-camera.js`.

The two charts requested the same due tide concurrently. A second refresh during each assembly produced one start and one finish. Repeated reads left the buyer’s receipt and balance unchanged. The existing fishery and catalog tests additionally resolve competing paid tenders for the same parcel. A cold server restart kept the buyer’s settled view and credit. The neighbour reopened the same charter with WebGL unavailable and read “Reedbank salt loft” and seven public racks at Galehaven Smokehouse in the ledger.

On this Windows machine, the 1080 × 760 headless Chrome run observed 1,089 ms for the floor and 1,091 ms for the roof. The floor rewrites 648 bytes of board positions per rendered pose. The roof rewrites 1,476 bytes of loft positions and moves the sling on one temporary 77-triangle rig. Settled work returns to the existing merged village mesh. The 390 px reduced-motion chart skipped the lift and recorded zero additional canvas frames in a settled 500 ms sample. These are local timing and geometry observations. Physical-phone performance and hosted playback remain unverified.

Fixed-camera captures are in `outputs/reedbank-raising/`. Compare `floor-survey.png` with `floor-settled.png` for the first paid build or `roof-survey.png` with `roof-settled.png` for the upgrade. `reedbank-roof.webm` records the real tide refresh and lift. `phone-roof.png` shows the independent captain’s reduced-motion result.

### City, market and catalog release gate

From the Windows checkout, run `node tests/local-release.mjs f313dd9` with the project dependencies and an installed Chrome or Edge. Omit the revision to test the current commit. The gate archives the candidate and historical `ae5efea` source, invokes their normal build scripts and serves their emitted Workers locally. It creates its own browser profiles, IndexedDB and D1 storage. The public and private runs use separate databases. It closes its browsers and emulators and removes the temporary checkout and storage on exit.

| Local release check | Observed result |
| --- | --- |
| Signed-out solo, fresh 390 × 844 touch profile | Followed the barge to Galehaven and saw the five-credit receipt. Built the floor at tide 9, sold a Fennec load and raised the roof at tide 14. The loft showed seven public racks. |
| Historical desktop profile, same browser origin | The historical build filed a Rose barge order. The candidate reopened the original save, settled the order, accepted the next sale and completed both construction stages. The historical bundle could reopen the resulting world without another debit. |
| Solo storage and package boundary | The solo profiles used no sign-in cookie or shared mutation request. Triggers covering the five public room/account tables recorded zero writes. Both builds excluded the register routes and sample definitions. |
| Private shared city | Two independent synthetic account sessions sold Rose and Fennec salt to the same market. At tide 8 one captain received payment while the other waited. By tide 9 each had earned five credits. Both filed the floor. Tide 10 settled one bid and charged one credit. The unsuccessful bidder funded the roof at tide 11, taking the combined balance from nine to seven. Both read the same seven-rack yard. |
| Concurrent reads and isolation | Both browser reads waited at the transport boundary until the same cutoff was due. The gate verified the preceding tide still occupied the D1 row before releasing both reads together. D1 recorded one journal row per tide from 5 through 11. Refreshing retained both balances. A captain could see only its own bid. An unregistered structure order returned 409. |

The private test uses the archived, unmodified Worker, its migrations and a disposable `WORLD_DB`. The harness sets the clock fields of that fixture once, **before filing the first order**, for twelve-second tides. Subsequent deadlines and outcomes come from the Worker’s wall clock and normal resolution. Two local OIDC fixture subjects produce separate verified sessions. A browser transport supplies the emulated Sites owner header at the test origin. The run selects the existing four-region `LOCAL_REGIONAL_ATLAS=play` option.

The shipped Reedbank plan and cargo marks work without a catalog edition. The Harbour Register editor, its SQLite drafts and its explicit activation and new-world pinning workflow belong to the local catalog lab. Neither release has a register write route. A later hosted catalog would need an authorized admin identity, durable versioned publication storage and an explicit choice of edition at world creation. Existing worlds and filed orders must retain their terms.

The phone test exercises touch and reduced motion in desktop Chrome emulation. Physical-phone input, real Google consent, actual Sites ingress, hosted D1 contention and an unattended hosted tide still require separately authorized validation. The packaging check previously waited for a receipt on the departure stall. It now follows the actual shipment and reads the receipt at the buyer.

The checked public Worker SHA-256 is `47f46c8440ca2f51aba5a79b9b075210c9ead41b5999edca659aca438cd830c6`. The private Worker SHA-256 is `86bd848d98f4ad0a1059888acf63dfb804d86d4b0a826bc9b7dd65b5cdf91824`. Selected captures are `outputs/release-rehearsal/phone-first-sale.png`, `historical-solo-loft.png`, `fresh-phone-solo-loft.png` and `private-d1-phone-loft.png` in the same directory.

### Reedbank’s third parcel · Brass Downs timber yard

Brass Downs (P4, tile 47) shares land edges with the market at Galehaven and Amber Dye Gardens. Two paid salt deliveries and a funded public drying floor establish its timber yard. Twin tracks branch from the quay lane to timber skids and a shear frame on the meadow’s seaward edge. The existing orchard, loft and quay stay in place. Cargo appears on the skids when the public Willow Cut raft is available. When it leaves, its destination shows the result in the form of timber at the cooper after a sale, planking at the damaged bend after a repair.

From **Galehaven Smokehouse → Visit Brass Downs timber yard**, or by picking the frame on the map, open the existing timber tenders. Selecting the yard only inspects it. The captain chooses whether to commit one store and one tide order. The original quayside and accessible ledger tenders remain available even without the district. Owners receive no rent, extra harvest, reserved job or automatic repair. Older charts derive the yard from their settled market and construction records. There are no new save fields, tiles or economic rules.

| T23 on the same surge | Late captain’s credit | Other captain’s Rose barge | Public reopening |
| --- | --- | --- | --- |
| Leave the raft on the skids | 5 | Held at Sirocco Slip | T26 |
| Haul the raft to the cooper | 8 | Held at Sirocco Slip | T26 |
| Haul the raft to the breach | 5 | Sold for 5 credits at Galehaven | T23 |

Run `node world/preview/canonical-campaign.mjs --skidway=repair --capture` for the two-account local Worker/D1 rehearsal. Use `wait` or `sale` for the other outcomes and `unbuilt` for the two-delivery control. The late merchant did not own Brass Downs. With two paid deliveries but no funded floor, the control world retained five racks and the original meadow at tide 23. The public quay still offered repairs. Filing left the other captain’s view identical. The test closed the browser and Worker before resolution, reopened both accounts and delivered duplicate callbacks to disposable D1. One callback advanced the tide, its duplicate advanced zero, and replay left the row and journal intact. Desktop keyboard navigation and a mouse click on the shear frame selected Brass Downs. At 390 px, the neighbour reached the same parcel by touch. The original quay and roof picking checks and measured estate clearances also passed.

Compared with the same `5ba2e7e` Reedbank mesh, the loaded yard brings the closed-bend scene from 1,670 to 1,953 triangles. The repaired bend goes from 1,673 to 1,830. Both versions use one merged settlement mesh. The two reduced-motion Chrome profiles rendered zero extra frames over their 400 ms settled samples. This measures geometry and idle submissions. Physical phone input and GPU frame time remain unverified.

The original procedural art is in `world/coast-mesh.js` under `timberSkidway`. The edition-independent display condition lives in `world/regional-catalog.js`. Matched real views in `outputs/reedbank-skidway/` include `unbuilt-desktop-t23.png`, `wait-desktop-t23.png` and `repair-desktop-t23.png`. `three-parcel-bend.png` shows their connection to the rest of the town and `repair-phone-t23.png` shows the touch view.


## Sedge House on the Rainward floodplain

On a new four-region world, visit Rainward Weald → Sedge House → **Fit out Sedge House**. One permanent public plot takes two stores from the successful builder and one bast bundle from the station. A twisting wheel shortens a paired commission from two working tides to one. A raised drying loft keeps finished coils collectable for ten tides instead of six. Both apply only to subsequent commissions at Sedge. Existing Rainward saves keep their original workshop rules. Standard commissions and the outer ferries remain available without construction.

| Same T7 late-captain commission | Ready | Last pickup | Verified delivery for two coils |
| --- | --- | --- | --- |
| Unbuilt | T9 | T15 | Outer ferries reach Alder T11 for 4 credits |
| Twisting wheel | T8 | T14 | Last high-water canoe reaches Alder T9 for 4 credits |
| Drying loft | T9 | T19 | Can use the T11 outer arrival, or return and board the T16 flood for the same 4 credits at T17 |

`node --test world/jungle.test.mjs` compares all three branches, competing construction, a simultaneous commission at its original quoted time, public stock, hidden filings, legacy worlds, expiry and replay. `node world/sedge-browser.mjs` files both builds by keyboard on the 3D chart, founds a separate 390 px touch captain on T6, and closes and reopens both profiles and the local SQLite server before the paid voyages. It also reviews and cancels a fit by keyboard after WebGL loss. The wheel and loft screenshots show the same T5 as the unfitted control, from the same camera. Captures are in `outputs/sedge-house/t05-idle.png`, `t05-wheel.png` and `t05-loft.png`. The original models are generated by `sedgeAnnex` in `world/jungle-mesh.js`. They reuse the existing working-mesh draw and require no idle animation or external assets.

The first accepted builder determines the permanent fit for all captains. The wheel’s early delivery depends on the boarding tide and available rack space. The loft’s longer collection window also keeps an uncollected commission on a shared landing longer. The scenarios establish these consequences on a local world. Player preferences and physical-phone ergonomics still need human testing.

## Rainward riverbank art and the working wheel

Open `npm run world:play`, found a merchant, and use **Regions → Rainward Weald → Visit Sedge House**. The shared fit owns the small apron on the river side. A twisting wheel has an exposed bentwood rim and hand crank. A drying loft has a steep straw roof, slatted shelves and pegs. Palm roof mats, a dyed awning, jars and the worn stone approach give the same building a recognizable outline across both fits. The bank uses a continuous silt and grass color field rather than one tinted face per hex. The selection still resolves to Sedge House.

Only an accepted paired commission at the wheel, or that commission reaching its ready tide, triggers a 940 ms turn. The rope maker occupies the frame while the captain's job is in progress. Two finished hanks appear on the apron or beneath the loft eaves if the owner has a ready pair. Other captains see the shared building and their own jobs. The pose is immediate under reduced motion, after a skipped tide or when reopening the chart. The control and ledger continue to use the established quote and confirmation.

| Matched T5 wheel at 1120 × 768 | 5aa75bc | Riverbank revision |
| --- | ---: | ---: |
| Close draw calls / submitted triangles | 9 / 29,671 | 10 / 34,497 |
| Strategic draw calls / submitted triangles | 65 / 121,272 | 66 / 126,098 |
| Median close rendered frame interval | 33.3 ms | 33.3 ms |
| Median CPU time inside renderer submission | 0.2 ms | 0.2 ms |

Measured in installed headless Windows Chrome 158.0.8127.37 with the local SQLite game and a 2.2-second static-camera sample per revision. Timings include the renderer's frame limiter; submission time is CPU-side. The extra draw is the independently moving wheel. The static bank and workshop dressing share the existing regional mesh. They add 4,826 submitted triangles even at chart zoom. No new image downloads or perpetual workshop animation.

`node world/sedge-browser.mjs --before` serves only the three renderer files from `5aa75bc` over the same normal local game. `node world/sedge-browser.mjs --visual` repeats the deterministic sequence and records the real current viewport. The keeper fits the plot with the keyboard. A second 390 px touch captain books a paired lay at T6. The wheel finishes at T8, and after cold reopening the outer ferries pay four credits at T11. In the matched loft world the pair is still available after an absence to T15, paying four at T17. The observer has no private braid. The phone taps the actual wheel rim to reopen Sedge House. The reduced-motion idle interval recorded **zero draws over 750 ms**. The unbuilt control also loses WebGL, inspects and cancels construction through the keyboard ledger, and restores focus to the choice. Both browser comparisons check for uncaught page errors.

Captures live under `outputs/sedge-riverbank/before/` and `after/`. Compare `t05-wheel.png`, `t05-loft.png` and `t05-strategic.png` at the same tide and camera. `t08-willow-phone.png` shows the late captain's actual finished pair. `after/two-ply-at-sedge.webm` follows the working wheel through settlement. Original sources are listed in `world/ART-SOURCES.md`.

Local regressions passed all 145 world tests and 48 match tests. The Sites build compiled locally. This visual checkpoint does not establish physical-phone performance, player recognition in a blind test, or hosted behavior.

## Heather's Rainward repair packet

In a new four-region world, fit either Sedge House workshop. When an Alder flood is forecast, Heather will pay for a single hand-laid line if both rack spaces are open, both timber loads are still needed, Sedge has three bast, and there is time to use the cargo before natural reopening. The League checks its own hold, stores and credit limit. A fishery berth or an earlier commitment can take precedence. The ordinary commission consumes one store and one bast. Ordinary boarding reserves one rack space and ordinary delivery pays two credits. Neither crafting nor booking reveals a player's pending order.

The forked pennon appears once there is real freight aboard. Select the Heather button at the workshop or in the ledger to visit the boat. Its slip names the crossing and arrival tide. After unloading, the same canoe is empty and the line is on the Alder rack. A captain can spend three personal stores and the public line to raise both timber loads. A loaded or repaired ferry suppresses the speculative commission. Worlds saved before this edition keep their previous League policy.

| Actual browser episode | Heather | Late captain | Public outcome |
| --- | --- | --- | --- |
| Sedge wheel and high water, T14 arrival of a second captain | Paid Sedge T14, boarded the chute T15, unloaded T16 | Commissioned at Crownleaf and earned 2 credits at Alder T17 | Keeper filed the twin lift, Alder reopened T18 against the normal T20 |
| Same opening, late captain chose Marsh | Same T16 unloading | Earned 1 credit and supplied the Marsh net frame T18 | Keeper used the line, leaving the Alder rack empty |
| Second crest of the Marsh branch, low water | Took the outer ferries T50, called at Kingfisher Bend T51 and unloaded T52 after a cold restart | Previous Marsh delivery remained settled | One hawser reached Alder without a fast crossing |

The first trial policy bought from any loom with two bundles, even without a fitted local trading partner. It could occupy one rack while the earlier Sedge paired-lay scenario was still waiting to sail. The retained policy requires a fully stocked, fitted Sedge station and leaves two bast at purchase. A loaded company boat can still prevent selling a two-coil lot to Alder until rack space clears. A single-coil load can take the remaining space or the funded Marsh outlet. These scripted scenarios establish two viable decisions and their costs. They do not establish human preferences or long-run market balance.

`node --test world/jungle.test.mjs` compares the same T13 starting position under an open or repaired ferry, stocked rack, reduced bast and pre-packet saved edition. It checks paid cargo, shared and private views, chronological replay and both routes. `node world/sedge-browser.mjs --packet --film` runs a keyboard builder and a 390 px touch late arrival on the normal SQLite game. Both profiles and the server close and reopen while freight and a private booking are outstanding. `node world/sedge-browser.mjs --packet --seine` verifies the Marsh choice and cold reopening at the bend. Chrome 158.0.8127.37, local emulation. Captures are in `outputs/rainward-packet/`: `t15-league-launch-phone.png`, `t16-alder-handoff.png`, `t51-outer-ferry.png` and `heather-repair-packet.webm`.

## Rainward cargo and the Alder public rack

The old T16 view read “1/2 hawsers” when Heather had delivered one and Willow was already carrying the second. The two-slot rack now shows one solid **On rack** coil and one dashed **Inbound** coil. An empty bracket means **Free**. The public desk shows aggregate capacity. Only the owning captain sees their filed booking, the cargo in their hold, and their sale receipt. The loom shows raw bast under its own mark. The finished good uses the edition’s existing `raincord` ID and mark from commission through receipt and public use. The original art is in `world/item-marks.js` and `world/jungle-mesh.js`. Their registered goods/model references are in `world/catalog/registry.mjs`.

Run `node world/sedge-browser.mjs --inventory` for the matched desktop/390 px episode. Two charters close and return after a local SQLite restart with one private dispatch filed and one public League vessel underway. On T16 Heather unloads, Willow has one inbound coil, and the Sedge keeper has no sale receipt. The keeper leaves a three-store lift quote open across the cutoff. Confirming expires it and files nothing. On T17 Willow receives two credits. The keeper reviews the current reopening tide and confirms. At T18 one hawser remains, the keeper has earned zero credits, and the ferry is due to reopen on T19 instead of T20. The quote also covers competing timber tenders. If only one load remains at settlement, it costs two stores and leaves the hawser on the rack.

Matched local captures at the same camera and tide are `outputs/rainward-packet/t16-alder-handoff.png` and `outputs/rainward-inventory/t16-alder-handoff.png`. The latter directory also contains `t16-public-and-reserved-phone.png` and `t17-lift-quote.png`. Chrome 158.0.8127.37 exercised keyboard and 390 × 844 touch emulation with reduced motion. Physical-phone and screen-reader checks remain open.

In the separate real-time crest rehearsal (`npm run world:play:crest`), the 390 px captain lost graphics, reviewed the updated salt quote in the ledger, paid two stores on loading and earned five credits on T18. The keyboard captain spent three stores and one landed public hawser for no pay. Supply and relief could use Alder on T16, four tides early. Automated regressions passed 13 catalog, 146 persistent-world and 48 legacy-match tests. The Sites bundle built locally.

## Rowan Roads weighhouse

At Amber Dye Gardens, **Survey Rowan Roads** shows the verge where roofing the public loft will open the town's seventh storage space. **Review roof at Amber** returns to the construction lot. Two paid salt loads and a settled drying floor are prerequisites. The builder commits a tide order, one store and two credits. The roof opens a public weighhouse on the adjoining Rowan Roads hex (R5, tile 56). The verge keeps its territorial owner. The town holds the salt, and any captain can follow the sign to Rose Steps and review a paying load.

The lane follows the terrain across the common edge with Amber (Q4, tile 48). The quay, timber frame, field, cottages, pass and road stay in place. A scale under an open teal roof marks the new receiving bench. With market stock present, one existing lot is drawn there first. A second inland lot fits on the drying floor. All other stock stays on its existing racks. The bench adds no separate inventory, income, privilege or upkeep. Old worlds use their settled roof level and real salt stock, with no migration.

Run `node world/rowan-browser.mjs`. It copies one closed T13 disposable SQLite world into two branches, introduces a second merchant, files or skips the same roof, closes both profiles and the server, and returns through the normal local game. At T14 the builder retained 7 credits with six public racks when waiting, or 5 credits with seven racks after roofing. Both markets were empty. Both late captains sold a Rose barge at T18 for 5 credits. The builder's pending order remained private. The existing full-yard rules test separately holds a seventh arriving load in the six-rack branch and pays one credit in the roofed branch. Every run uses the same original geography and buyer rules.

Matched T14 desktop views are `outputs/rowan-weighhouse/wait-t14.png` and `roof-t14.png`. The 390 px reduced-motion T18 view is `rowan-phone.png` in the same directory. The phone rehearsal taps the modeled roof and follows its load action. Desktop uses the keyboard. Human recognition of the expansion and physical phone hit accuracy remain playtest questions.

### Watching Rowan Roads open

Run `node world/rowan-browser.mjs --film` in the checkout. The normal local game starts with two isolated Chrome profiles and a disposable SQLite world. The test records the keyboard captain at the same Pearl Narrows camera in both T14 branches. A roofed loft makes the cart lane advance from Amber, the weighhouse frame rise and the striped canopy settle in 1.52 seconds. The unroofed branch keeps its verge. At T18 a second captain's Rose barge sells for five credits in both branches. Only the roofed market has a receiving bench. One real stored lot slides up its runners in 0.82 seconds. The seated lot remains visible. At chart zoom the roof and occupied-bench symbol sit at the end of a line joining the market, Amber and Rowan. An active freight trace takes precedence.

The test closes both profiles and the server with the builder's order pending. Until settlement, both profiles see the unbuilt verge. Normal motion records lane, frame, canopy and settled in order. The 390 × 844 reduced-motion profile immediately sees the completed building and can tap its roof to review a paying trip. A same-tide refresh and another cold reopen after delivery retain the building and salt without repeating the work. No new simulation fields or inventory are involved. Keep `outputs/rowan-raising/wait-t14.png` and `roof-t14.png` for the fixed-camera comparison, `district-chart.png` for strategic zoom, `rowan-phone.png` for phone selection and `reedbank-growth.webm` for the actual keyboard captain's view. Physical-device performance and unaided recognition of the small chart symbol still need human playtesting.

### Finding regional work on the first visit

`node world/lost-harbour-browser.mjs --regional-openings` opens a disposable canonical coast with all four regions. On revision `14e19b6`, a fresh T4 merchant's Harbour bearings showed a landing and a 5-credit salt bid. A funded White Reach cutter and a Rainward loom with raw bast were both usable via the region index. Neither appeared in the bearings. The opening looked identical on return at T11 except for the changed salt bid. See the matched, fixed-camera 390 × 844 captures in `outputs/regional-openings/before-t4.png` and `after-t4.png`.

The two extra marks take one row on the existing mooring slip. One shows a cutter's arrival and quoted pay with no store outlay. The other shows the cost of hand laying and the tide the hawser is ready for a separate dispatch. Pressing either selects its actual producer and the indicated route or pattern. The worksite still obtains a fresh quote and requires confirmation. Available stock, reservations, store costs and credit headroom come from the existing booking terms and the captain's chart. A commission also requires a currently usable outlet, whose future demand can change. A depleted preferred producer can yield to the other site. A captain already carrying goods or holding a commission gets their existing cargo or collection bearing.

The reduced-motion touch captain commissioned on T4, then chose the Reed ferries to Alder on T6. A second, keyboard captain founded on T7 and chose the cutter for Marsh Net Loft. After closing both profiles and restarting SQLite and Chrome, Alder had paid 2 credits at T9 and the loft paid 1 at T11. On the second round the same captains reached balances of 4 on T16 and 2 on T15 respectively. Neither received the other's receipts or saw its sealed order. These are accelerated game tides. Standard six-hour tides let a new player inspect terms and file an order in a single short sitting. Watching payout in that first hour requires an accelerated local table.

The complementary `node world/lost-harbour-browser.mjs --moorings` browser run took two coastal holdings by keyboard. A late touch captain sold Ochre salt for four credits at T10, then shifted mooring for one store and took supplied Alder Weald at T11. Its fallback ledger retained the holding after graphics loss.

The separate `node world/coast-competition.mjs --quick` comparison ran two 56-tide campaigns with the merchant entry times reversed at T11/T25 (seed 143), and replayed the first campaign without a restart. The bearings-following merchant earned 33 credits with early entry and 25 with late entry. Ridge salt supplied 25 and 17 of those respectively. In both rotations the land captain ended with six holdings. Salt drew most of this policy's income, but it chooses the first viable lead and the UI still lists salt first. These runs support showing alternative jobs. They do not measure human preference or establish a need to rebalance fares. Hardware phone taps, screen-reader speech and unaided human discovery remain open.

### A late hawser against a full Alder rack

Run `node world/sedge-browser.mjs --rack-race` for two reduced-motion Chrome profiles, 1120 × 768 and 390 × 844, and a disposable canonical SQLite coast. Replay both branches from the same T15 save. Heather League has one real hawser aboard at Sedge. The incumbent has already filed a sealed order for the other bay. A merchant founded on T14 and commissioned a hawser in time to read a T15 Alder quote of two credits on T17. The incumbent's filing is invisible to the merchant and occupies no space until settlement.

| At the same tide | Heather takes the chute | Heather takes the outer channel |
| --- | --- | --- |
| T16 Alder, landed / inbound | 1 / 1 | 0 / 2, Heather at Kingfisher Bend |
| T17 Alder, landed / inbound | 2 / 0 | 2 / 0 |
| First paying sale if confirmed on T15 (exact rules) | Marsh, +1 at T18 | Marsh, +1 at T18 |
| First paying sale after letting the quote expire (browser) | Marsh, +1 at T19 | Marsh, +1 at T19 |
| T19 after one public rigging order, landed / free | 1 / 1 | 1 / 1 |

At T15 both Alder approaches were quotable. When the merchant also filed for Alder on a copy of that save, the incumbent won priority and the entrant received a missed receipt on T16 with zero pay. The browser captain instead kept the quote open across cutoff. Confirmation correctly disabled, booked nothing, and offered a review. Changing to Marsh required a fresh confirmation. Closing both profiles and restarting the outer-channel branch recovered the sealed Marsh order and Heather's boat at the bend. T17 then showed one private coil in the merchant's hold with a net frame reserved at Marsh. From the expanded hold, a 44-pixel keyboard/touch control now goes straight to Alder's public rack. Previously a captain inspecting cargo for Marsh had no link there. A same-tide refresh retained the single T19 payment. The incumbent collected two credits for its own earlier Alder delivery.

**Scope of the diversion.** Rainward chooses the course at boarding. No existing rain or flood reroutes an underway Heather packet. After the merchant actually reads the quote, the outer branch changes only that boat's course in the closed disposable save. This measures whether a loaded boat taking the longer channel changes access or payout. It does not show an NPC autonomously diverting for weather. The separate coastal relief transport check uses an existing, legal diversion order for an NPC's loaded packet. In the Alder swell the sheltered course delivers at T32 versus T34 outside, once in either case. That relief contract and the hawser rack serve different markets.

Run `node --test --test-name-pattern="either captain can reserve|loaded company packet" world/jungle.test.mjs world/relief.test.mjs` for the transport and capacity checks. In both seat rotations one captain could take both bays with a two-coil load. From T9 both coils were public, and the other captain could fit one to free a bay at T14. With nobody using the rack it stayed full through T24. Slow public consumption can therefore block sales at Alder even after exclusive transit reservations end. The paired scenario demonstrates an alternate payout under one busy tide and seat priority; it does not measure overall market balance.

Matched phone evidence is in `outputs/alder-rack-race/chute-rack-t16.png`, `outer-rack-t16.png` and `late-cargo-t17.png`. Browser checks used Chrome 158 with emulated touch. Physical-phone use remains unverified.

### Comparing a register plan with its built parcel

Run `node world/catalog/browser.mjs --works` in the local checkout. The owner first inspects the seeded Reedbank salt works. The editor now projects its actual building triangles onto the perimeter of tile 48. Built and upgraded models share a camera and scale. The plane is a survey illustration of the playable footprint; furnishings and neighboring buildings appear in the game. Granary specimens use the same example tile. The original stage marks label each model independently of the definition's inventory mark.

The 390 × 844 touch rehearsal used the existing owner approval and keyboard-opened mark picker. It chose a market-stall mark, saw that assigning the trestles to both stages blocked saving and activation, and verified that the server independently rejected the invalid definition without changing the register. Choosing the Amber Dye Gardens site supplied a legal pair with 384 and 590 model triangles. A competing second plan could be saved as a draft, but the occupied binding prevented activation. The ordinary captain received HTTP 403 on the owner script and activation request.

In the new world pinned to edition 2, a paid Rose Steps delivery unlocked the surveyed floor and the captain built the trestles on T9. A second paid delivery unlocked the canvas hall. The owner retired the definition with the upgrade order sealed. After a cold reopen, the order settled on T14, giving the public rack seven spaces. A second reopen retained that hall and its settled balance. A subsequently created coast omitted the retired plan and kept the original Reedbank works.

See `outputs/catalog-works/duplicate-stage-390.png` and `parcel-proof-390.png` for the editor and `settled-trestles.png` and `settled-canvas-hall.png` for the resulting board. The editor remains a terminal-approved loopback tool. These tests use disposable worlds, desktop Chrome and phone emulation. A physical handset and assistive-technology speech remain unverified.

### White Reach · A pitch run from Amber Strand

From `npm.cmd run world:play`, found a merchant, visit White Reach and select Amber Strand. The pan, market arm and brine basins already differentiated Rose Steps in Ochre. At Amber the keg stood on snow beside the same hut silhouette as the adjacent landing. Amber now shelters its pitch kettle under a ribbed, upturned driftwood hull. A short rack and paired skids lead to the runner. A split cornice, low wind lips and exposed blue seams give the western snowbank a readable outline at both camera scales. The reference was the previously reviewed HomeGrown devlog WTUB5HXJs94 (5:08 and 8:34): group the tools around the working side and keep the ground between stations open. All geometry and pigments are original.

Run `node world/lost-harbour-browser.mjs --amber-strand --before` for the 3148867 visual baseline and `node world/lost-harbour-browser.mjs --amber-strand --film` for this version. Both start at T4 on a fresh disposable canonical coast. The keyboard captain confirmed a lee-cutter booking at Amber. One pitch keg went aboard the initial sledge on T5, reached Warden Steps on T6, and paid one credit at Marsh Net Loft on T8. The 790 ms roll down the loading ways plays on a witnessed pickup with the yard in close view. The static rack displays actual public stock and the moving keg belongs to the captain's settled load. A separate reduced-motion touch profile on a 390 × 844 viewport inspected and backed out of the same quote, kept its hold empty and had zero extra canvas draws over 550 ms of idle time. A translucent hover color had washed out the booking confirmation after a touch; the primary action now keeps its dark fill.

| Same camera and tide | Draw calls, before → after | Submitted triangles, before → after |
| --- | --- | --- |
| 390 px booking at Amber, T4 | 9 → 9 | 37,938 → 38,591 |
| 1100 × 740 yard, T4 | 17 → 17 | 56,323 → 56,976 |
| Keg aboard, T5 | 19 → 19 | 56,478 → 57,131 |
| Strategic chart tracking the shipment, T6 | 53 → 53 | 126,225 → 126,878 |

The moving keg used 20 calls and 57,131 triangles during the handoff. In the separate recorded run the chart frame showed 126,842 triangles and the same 53 calls. These are local headless Chrome Three.js render counters, not physical-phone frame times. Records are under `outputs/amber-strand/{before,after}`: `strand.png`, `chart.png`, `phone-quote.png`, `on-runners.png` and the after-only `strand-departure.webm`. The original procedural art lives in `world/winter-mesh.js`, with the witnessed pickup wired in `world/coast-camera.js`. The geometry uses the existing Crownreach primitives in `world/coast-mesh.js` and station layout in `world/winter-catalog.js`. No external art files are required. Human recognition of the new landmark and hardware phone performance remain open.

### White Reach · transshipping an icebound pitch keg

On 5daa222 the yard showed one keg aboard at tide 8, with the sled unable to deliver before tide 15. Its action button disappeared on loading. New winter yards offer the same booked keg to the lee cutter only while the sled remains at its source and changing course would arrive strictly earlier. Booking uses one order and gives the unused one-credit tariff back to the loft purse, up to its usual cap. The original provision has been spent. The catch share and berth remain reserved. Earlier winter saves retain their original passage rules.

Reproduce with `node world/lost-harbour-browser.mjs --lee-transfer --film`. The test founds two independent merchants through the four-region game, closes both profiles and the local server, then forks the same tide-7 SQLite save. In one branch the phone captain keeps the sled. In the other the desktop captain seals a transfer, both profiles close again, and the same sealed order is recovered at Cairnwick. The other captain's chart is identical before and after filing.

| Same source, keg and booked loft | Tide 9 | Payout |
| --- | --- | --- |
| Keep ice runners | Wait at Cairnwick; keep the order slot | 2 credits at T15 |
| Transfer to the lee cutter | Move to Warden Steps, then Bell Skerry | 1 credit at T11 |

The 390 px touch profile opens the comparison and cancels. With WebGL unavailable the same captain can review and dismiss it in the ledger using the keyboard. The desktop confirms with Enter. The strategic chart traces the settled cutter to Marsh Net Loft. The rules comparison also exercises a zero-store crew booking, a two-credit catch share, unchanged rival views, cold replay, a legacy loaded sled, and the earlier keg dressing two additional nets by T12. On firm ice a newly booked sled paid 2 at T7 and its direct cutter alternative paid 1 at T8.

Capture files are `outputs/lee-transfer/phone-decision.png`, `lee-chart.png` and `lee-passage.webm`. The movement reuses the original sled and cutter meshes and their existing route points. This checkpoint adds no model or texture file. Browser evidence uses local Chrome, synthetic profiles, a disposable database and an injected test tide. Physical touch, human preference between the offers and hosted execution remain unmeasured.

### Salt, pitch and rope under the same competition

Run `node --test world/freight-careers.test.mjs`. In PowerShell, set `$env:CROWNREACH_FREIGHT_REPORT='1'` to print the per-run receipts, costs, courses and waits. Each comparison clones the same canonical world immediately after founding the test captain. The territorial incumbent, trading rival, NPCs, starting tide and weather are identical at that point. Subsequent public stock and rival actions can diverge as a consequence of the test captain's orders. Each policy prioritizes one good, can switch to available alternatives, and chooses real courses using public quotes. Income is actual receipts less salt purchases, sled provisions and loom/portage costs, valued one for one in stores and credits. Draws move money and earn nothing. The margin excludes territorial expenditure, holdings and the value of helping a public works site.

There were 36 separate 48-tide runs: three preferences, early and late arrivals, and six sets of starts and opposition. Late arrivals entered after 24–43 incumbent tides. Four existing seed/phase configurations retained earnings; two additional configurations let wealthy captains bid for affordable land. In the retained-earnings cases each policy spent 29–42 of 48 tides with no selected job, at least seven credits and no room to draw stores. Their 30-tide margin ranges were salt 5–6, pitch 6–7 and rope 4–6. Those terminal balances give little evidence about the relative productivity of repeat voyages.

| Fresh seed and entry, with territorial spending | Salt first | Pitch first | Rope first |
| --- | ---: | ---: | ---: |
| 3011, early | 13 | 9 | 6 |
| 3011, late | 11 | 14 | 8 |
| 7723, early | 13 | 12 | 9 |
| 7723, late | 9 | 14 | 8 |

Cells are first-30-tide freight margins. All 18 late starts received a first payment within 3–5 tides. With an empty hold and no loom job, the longest consecutive wait for any policy-qualified offer outside the near-cap condition was two tides. That measure excludes time already working or carrying freight. The salt policy cleared both ridge and barge sales, the pitch policy cleared all three winter passages, and the rope policy used the flood chute, reed ferries and Marsh seine. Rope earned less on the two fresh configurations. A paired lay can lose its buyer, and a one-coil Marsh delivery provides a public net for only one credit. These runs measured neither human preferences nor the strategic value of that net. No tariff or capacity change followed.

**Reproduced opening problem.** Against another rope crew on seed 5219, Alder's last two spaces were reserved after a double lay was commissioned. Bearings pointed back to the loom while both coils were still ashore and the captain could legally take other freight. The original waiting policy collected its first payment after 15 tides. With an existing funded side job visible, the same captain was paid after 7. The 30-tide margin remained 4 in both runs. When a braid is ready for the next cutoff and neither destination can accept it, Bearings now shows the staged amount, collection deadline and available salt or pitch work alongside the loom. Visiting the alternate worksite still requires a separate booking. A second loom commission stays unavailable.

**Real browser check.** `node world/lost-harbour-browser.mjs --loom-freight` starts two isolated local Chrome profiles. The first captain used the keyboard to commission and dispatch a paired lay. A later captain at Sedge saw two coils ashore, a T14 deadline and a funded pitch passage on a 390 px touch-emulated map. Reviewing the pitch offer left the order empty. After sealing and cold restart both the pitch filing and the original braid persisted. The first captain received 4 credits for the two coils; the later captain received 1 for the pitch at T11 with both own coils still ashore. The rival's view did not reveal the pending pitch order. Capture: `outputs/loom-freight/waiting-at-sedge.png`. Timing and balances are local-fixture evidence. A physical phone and unaided human discovery were not tested.

### Tamarisk Well · one Fennec overflow, two public outlets

A fresh canonical market has one buildable bench at Tamarisk Well. An order and two stores buy either a lime-lined brine cistern or a covered pack shed. Both capture a maximum of one otherwise-lost Fennec harvest when its two racks are full. A reserve can be released on a later tide only after the normal harvest and only into an empty target yard. The cistern serves Fennec during dust. The shed serves Rose Steps in clear weather. Both use the ordinary queue, road/barge timing, account capacity and actual Galehaven sale bid. Leaving the plot open keeps the stores and the later choice. Active saves and markets extended from an older regional chart do not gain the plot; custom curing contracts are excluded.

| Matched public shortage | Idle | Cistern | Pack shed |
| --- | ---: | ---: | ---: |
| Fennec, T14 dust | 0 lots | 1 lot | 0 lots |
| Rose Steps, T19 clear | 0 lots | 0 lots | 1 lot |

`node --test world/regional-trade.test.mjs` checks all six branches, full yards, vacant-rack harvests, simultaneous proposals, one charge, private filing, earlier saves and deterministic cold replay. Each release let an independent late charter book from the depleted supplier. The other pan stayed in operation in every branch.

Run `node world/lost-harbour-browser.mjs --tamarisk` once with each of `--idle`, `--cistern` and `--shed`. Isolated profiles founded ordinary charters and used the local four-region server. The 390 px captain reviewed, backed out, filed and withdrew a proposal without changing an observer's chart or the idle control. A desktop captain sealed each real build with the keyboard, closed the profile and server, then recovered the filing before settlement. Two carriers emptied a pan. A later captain collected the reserve, taking the ordinary barge for 5 credits at T18 (Fennec) or 3 at T23 (Rose). Those bids came from different sale tides and are not guaranteed construction returns.

Matched tide-12 captures are in `outputs/tamarisk/idle-T12.png`, `cistern-T12.png` and `shed-T12.png`; the touch-emulated well is in `cistern-phone.png`. The original palm, draw well, pass and coast remain in the same positions. Both structures are part of the existing cargo mesh, with no extra draw loop. Physical phone performance, unattended human uptake and the relative frequency of the two shortages in long campaigns remain unmeasured.

### Tamarisk Well presentation and reserve replay

Run `node world/lost-harbour-browser.mjs --tamarisk --art --cistern` and `node world/lost-harbour-browser.mjs --tamarisk --art --shed --film` from the checkout. Append `--before` for the same actions with the renderer from 8bd9737. The harness uses the ordinary chart, local SQLite and fresh browser contexts. Its clock steps between tides. It closes its own browser and server and removes its temporary database.

At T11 both settled works were empty. At T12 the same surplus filled one public reserve. The close camera now frames the palm and the working bench together. The cistern’s brass-colored cork and brine rise inside a fixed lime rim. A strapped pack skid slides underneath the shed’s cut canvas edge. On a witnessed release the motion reverses. A same-tide refresh added no receiving frames. A cold restart displayed the stored piece immediately. Two carriers then emptied the relevant pan. Fennec received the cistern lot during the T14 dust window; the late captain sold it for 5 at T18. Rose received the shed lot on clear T19; the late captain sold it for 3 at T23. Both releases rendered in the close view. Keyboard navigation, the 390 × 844 touch interface and its public reserve label passed. The reduced-motion phone rendered zero new frames in a measured 350 ms after settling. The regular scene continues its existing water animation.

Headless Windows Chrome 158.0.8127.37, renderer-reported calls / triangles, 1100 × 740 unless noted. Values are settled samples. The earlier close framing submits a larger part of the coast.

| Stored view | Previous release | New models in previous framing | Final player view |
| --- | ---: | ---: | ---: |
| Cistern | 6 / 27,092 | 7 / 27,341 | 6 / 18,813 |
| Pack shed | 6 / 27,113 | 7 / 27,228 | 6 / 18,700 |
| Cistern, strategic | 66 / 127,312 | 67 / 127,561 | 67 / 127,561 |
| Cistern, 390 px | 5 / 18,564 | 6 / 18,813 | 6 / 18,813 |

The final empty views used five calls per frame. The separate movable lot adds one visible draw when stored and none after release. The surrounding architecture and salt crust stay batched. The 1.05 s movement uses the existing renderer loop. The 154 persistent-world, 48 match and 13 catalog tests passed, and the local Sites build validated. Physical phone GPU timing and unprompted human recognition remain unmeasured.

Matched game states and the 2.5 s pack-skid recording are in `outputs/tamarisk-work/`. Within `after/`, compare `cistern-empty.png` with `cistern-stored.png`, or `shed-empty.png` with `shed-stored.png`. Each pair keeps its camera fixed across tides. `cistern-phone.png`, `cistern-chart.png` and `shed-harvest.webm` show touch, overview and witnessed motion. `before/` contains the previous renderer at the same game states.

### Alder Downs boundary and the Weald counterattack

Two matched local games used paid landings from Hearth Quay to establish the same three supplied holdings (Downs, Weald, and tile 52) by tide 7. A second merchant then founded at Hearth. The incumbent posted its one watch at the Downs in both games. Only the handback order differed at the fork.

| Outcome | Retain the Downs | Return the Downs to common use |
| --- | --- | --- |
| Incumbent treasury and upkeep at T8 | 9 stores, 1 upkeep | 10 stores, 0 upkeep |
| First entrant landing attempt | 5-store challenge at T10 held; 3 stores left | 2-store landing at T9 secured the Downs; 6 stores left after income |
| Later counterplay | Heather also bid on the Weald at T12 and T15. On T17 the entrant took a supplied Weald for 5 stores; the Downs still belonged to the incumbent. | The entrant could immediately plot the Weald through ordinary territorial routes. Its new Downs title can itself be released or challenged. |

The sealed proposal and the private supply estimate were invisible to the other captain. The map and server were closed and reopened with both profiles before settlement. A simultaneous paid bid can win at the outgoing gate that tide. A private filing never assigns a beneficiary or removes existing capture respite. A voluntary handback recorded in the return journal is distinguished from an involuntary loss. Old worlds lacking the agreement reject the command and omit the new chart control.

From the checkout, run `node --test world/downs.test.mjs`, then `node world/lost-harbour-browser.mjs --downs` and repeat with `--hold`. The browser rehearsal uses keyboard and a separate 390 × 844 touch-emulated profile. It also reloads with WebGL disabled, selects the Downs on the engraved map, files and cancels the new holder's order, and verifies the saved order each time. Matched desktop captures are `outputs/downs-common/held.png` and `outputs/downs-common/common.png`. The entrant's actionable overview is `outputs/downs-common/common-chart-phone.png`. The tests use disposable local storage. The two openings demonstrate achievable outcomes under one set of weather and NPC decisions. They do not measure human strategy preference or physical-phone performance.

The final suite passed 157 persistent-world, 48 match and 13 catalog checks, plus the local package build. The ten-minute first-session browser rehearsal reached tide 20 with its ordinary salt sale and public ferry repair intact. On the 390 px handback review the cancel and confirm buttons had separate, unobstructed 44 px-or-larger touch targets. The real holder's decision is captured in `outputs/downs-common/decision.png`. A staffed parish granary is a further cost: the private review discloses its stored grain, and settlement closes the house through the normal title-loss rule.

### Returning to the Alder approaches

A landless Hearth Quay captain can inspect the last settled change at the Downs or Weald and stage one affordable landing. A slack mooring line marks a voluntary handback. Crossed, brass-tipped staves mark an unsuccessful NPC challenge. The ordinary closed gate stays in place after a quiet interval. The strategic chart uses its existing boundary marker to point to the affected approach. Enter or tap there to return to the object and its quoted action. The first action selects the crew and destination. Filing still requires confirmation. The × marks the report read.

The three local browser rehearsals use independent profiles for Alder Ward and Second Standard. Ward acquired the same three holdings and posted its watch at Weald in every run. Second Standard was landless with six stores, marked its report read, and closed its profile for two tides. Both profiles and the local SQLite server were closed before the return.

| Settled history | Move staged by the returning captain | Settled result |
| --- | --- | --- |
| Ward voluntarily opened the Downs at T11 | One crew and one fare, 2 stores | Supplied Downs at T12 |
| Heather League challenged Weald and was turned back at T12 | Three crew and two fare to challenge the Downs, 5 stores | Supplied Downs at T13 |
| Ward kept the Downs through T11 | Same 5-store challenge | Supplied Downs at T12 |

The NPC challenge uses its ordinary T12 decision. The other two returns share T11. A failed challenge describes past settlement only. All three orders succeeded in this setup with the watch posted elsewhere. A new rival bid or a different defense can change the result.

Run `node world/lost-harbour-browser.mjs --downs --return` with `--opened`, `--repelled` or neither. Each run checks 390 × 844 touch emulation, 1100 × 740 strategic zoom, keyboard focus, a second confirmation, cold settlement and the absence of the stale marker on reopening. The defended branch files from the SVG ledger with WebGL explicitly unavailable. All three use Chrome reduced motion. The rule regression in `world/downs.test.mjs` also covers sealed handbacks, missing or duplicate journal rows, insufficient stores, missing routes, an already filed order, and a world without the Downs agreement.

Local captures in `outputs/alder-return/` are named `opened`, `repelled` and `steady`, each with a `-close.png` phone view and a `-chart.png` desktop view. The harness uses temporary local storage and closes its Chrome and server. Physical-phone input, screen-reader narration and human recognition of the new symbols remain unmeasured.

Release regressions passed 158 persistent-world, 48 match and 13 catalog tests. The local Sites build validated its Worker artifact. The original common-landing browser rehearsal reached its supplied T9 landing. During the one-tide loss rehearsal the test still searched for the former salt button label after withdrawal. Updating that assertion to the current “Review load” control and checking that the order was empty restored the test, including the T19 sale for 5 credits.

### Pearl Company and the Mother-of-Pearl crossing

A Sunport merchant founded at T4 took 28, 43 and 68 with paid landings, then had six stores at T10. From there the merchant could take open Rowan Roads for three stores or take Mother-of-Pearl Light for six. The latter cut the Company's Ochre Weald off from its capital. At the previous checkpoint the Company opened its fallback landing at Meridian Light on T12 but still held a disconnected Weald on T30. Its treasury ended at nine stores and no recovery bid had occurred.

In a newly founded four-region game, the Company now tries one ordinary funded landing during an occupation of the Light if its own Weald is cut off. Its legal routes, current treasury and public forecast govern the bid. It respects capture respite. A repulse stands for as long as the same captain keeps title, even if that captain quietly moves the watch. A later change of title clears the old station mark. Owners, prices, force, defense and income follow ordinary rules.

| Early captain's choice | Company's response | T14 Company position |
| --- | --- | --- |
| Take Rowan Roads and leave the Light alone | Keeps its original route without a recovery bid | Three supplied holdings, including the Light and Weald |
| Take the Light, leave the watch elsewhere or shelter | Opens Meridian at T12 and wins the Light at T14 | Four supplied holdings, including Meridian and Weald. Treasury 11 |
| Take the Light and post the watch there | Opens Meridian at T12 and its T14 landing is repelled | Two supplied holdings. Weald remains Company-owned and cut off. Treasury 9 |

The T14 landing cost two fare plus three crew before income. With only four stores in the affordability control the Company could not bid. A second captain founded at T14 and paid to take Weald at Alder and Alder Downs by T16 in both contested branches. Posting the watch at Alder Weald kept both supplied through T30 in this rehearsal. The Company never saw the Sunport captain's sealed watch assignment. Both branches produce the same ordinary raid before strength settles. Island-wide balance and player preferences remain unmeasured.

Run `node --test world/pearl-pilots.test.mjs` and `node world/lost-harbour-browser.mjs --downs --pearl`, then repeat the browser command with `--hold`. The two local browser runs use independent synthetic profiles, ordinary paid orders, a cold restart before settlement and another after settlement. The reduced-motion desktop scene and keyboard-accessible chart report the same public outcome. The late captain files through a separate 390 px touch-emulated profile. The screenshot instrument only frames the camera and projects the selectable tile. Matched T14 images are `outputs/pearl-pilots/relit.png` and `outputs/pearl-pilots/defended.png`.

Earlier relief-only coasts and pre-pilotage saves retain their original Company behavior. The new public record contains only the settled tide and title holder. The original signal mast hoists a lantern and pennant when the Company recovers the Light, or a lowered barred board after the landing is repelled.

Validation passed 160 persistent-world, 48 match, 13 catalog and 9 local Worker/D1 preview tests, plus the local Sites package build. The faction-specific two-profile captures used SQLite. No hosted scheduler or real device was exercised.

## Earning credits, reopening the ferry and holding the bank

At tide 17 two independent captains returned to the same canonical world after both browsers closed and the local SQLite server restarted. The late trader's five-credit salt receipt already selected Galehaven Smokehouse. On the previous build the steward returned with no map selection, although the ferry had accepted their timber and two of their parcels were supplied.

The steward now returns to the actual crossing. A timber mark dates their latest accepted contribution. The crossing reports its public opening independently. An inspection control leads to a bank only when the steward actually holds it in supply. The steward can keep the watch or change to harvest there. Dismissing the return report persists across reopen while the underlying work receipt remains on file.

| Captain at T17 | Persisted outcome on the map | Choice exercised |
| --- | --- | --- |
| Alder Keeper, crown founded T4 | Accepted timber at T13 and T14. The public ferry opened T16, four tides before the natural T20 opening. Both holdings were supplied. No sale credits. | Pressed Enter to inspect Alder Weald, then explicitly changed that bank's watch to harvest. Inspection alone left the order untouched. |
| Ochre Oar, merchant founded T12 | Salt reached Galehaven on T16 for five credits. The sale earned a fishery stamp, but Heather League still held the berth on T17. | Inspected the market on a 390 px screen, visited Rose Steps and explicitly booked another two-credit barge. T18 showed salt aboard and three credits remaining. |

The return choice uses the captain's own accepted receipt; the public chart exposes the settled opening tide and time saved. The rules regression covers a competing rejected load, a partly filled repair, expiration at the next crest, and a save with no works record. Browser assertions compared the peer's entire chart before and after the other's private filings. A separate run dismissed the steward's report and checked that the trader's receipt remained unread. The graphics-free chart showed the same dated service and reopening at tile 58.

Repeat with `node world/lost-harbour-browser.mjs --downs --careers` and add `--dismiss` for the independent acknowledgement check. Both profiles used reduced-motion Chromium, one 1100 × 740 desktop with keyboard and one 390 × 844 touch emulation. The five local captures are in `outputs/crossing-careers/`: `before-steward.png`, `steward-ferry.png`, `steward-bank.png`, `trader-sale.png` and `trader-next-load.png`. The timber mark reuses the original art in `world/item-marks.js`. These scripted choices establish reachability and persistence. Unaided human discovery and physical-device input remain to be observed.

All 231 automated checks passed (161 persistent-world, 48 match, 13 catalog, nine local Worker/D1). The local Sites package build also passed. The matched two-captain screenshots exercised the SQLite playtest server.

## Galehaven's tidal drying beds

A settling town can move its local brine harvest onto the Amber drying floor. The floor and its timber yard give the town more capacity. The exposed beds take one extra tide to drain when Galehaven's own forecast surge coincides with the ten-tide local harvest. The shared Amber roof must be standing before that harvest to shelter it. Salt already racked and cargo already aboard keep their ownership and attribution. A full market cannot overflow into extra stored salt. The rule is pinned when opening a new four-region atlas; earlier worlds, an undeveloped shore and ordinary harvest tides retain their existing supply schedule.

The first experiment removed the whole local lot. It disturbed Heather League's longer trade cycle. A one-tide delay applied to every shore also changed unrelated early pitch and relief openings. The accepted design confines the exposure to a working tidal floor and releases one delayed lot after the next regular curing shift, subject to the usual rack limit. No event changes the published routes or awards extra credits.

Three copies of one T13 SQLite save began with the same two paid desert deliveries and open drying floor. A late merchant founded in each branch. The steward could fund the public roof for one store and two trade credits. The merchant could buy salt at either desert pan. Both browsers closed at T17, including while the import was at sea, and returned after a server restart.

| Choice before the local T20 surge | T20 result | T21 curing shift |
| --- | --- | --- |
| Keep the floor uncovered, wait | Empty rack, posted bid 5 | Misses one catch. The shore bed then releases one public salt lot. |
| Send a Rose Steps barge on T16 | Late captain paid 5 on T20, one salt on rack. The purchase emptied the buyer’s purse. | Cures one catch using the imported salt. The delayed shore lot can still go on the rack. |
| Roof the floor in advance | One public salt, posted bid 4. No private payment for protecting it. | Cures one catch using the sheltered harvest. |

At the later T70 surge, Heather League's own nets produced one extra catch with the prepared roof and zero on the uncovered shore that tide. In both cases a real NPC net and a real salt lot are needed. A separate stored-lot control retained its contributor through the surge. A roof completed on T20 survived but arrived too late to shelter that harvest. The exact-rule test compared a serialized pre-surge world with uninterrupted settlement, then continued through subsequent harvests.

Run `node world/rowan-browser.mjs --shore-surge` for the actual Chrome, keyboard and 390 × 844 reduced-motion touch rehearsal, or `npm.cmd run world:playtest` for a fresh disposable table. The close views share their camera and tide: `outputs/shore-surge/wait-t20.png`, `outputs/shore-surge/roof-t20.png`. The late captain's market receipt is `outputs/shore-surge/merchant-t20.png`. Browser evidence uses the local SQLite server and synthetic time. Physical phones, human choice frequency and production behavior were not measured.

All 162 persistent-world checks, 48 match checks, 13 catalog checks and nine local Worker/D1 checks passed. The Sites package built locally. The three surge branches used SQLite rather than hosted storage.

### Larger tiles and anchored navigation — local shared world

The four-region 3D renderer uses a radius of 2 model units. A regular hex grew from 1.732 × 2 to 3.464 × 4 (2.598 to 10.392 square units). The shore company still measures 0.294 × 0.193 in plan. On its working estate its centre stands 0.965 units from the parcel centre, up from 0.344. Quays, plots, the selected tile's ring and the strategic camera follow the new grid. Existing model geometry, charter rules and 2D locations retain their own scales.

Reproduce the matched tide-4 captures and observations with `node world/preview/board-space.mjs --before` and `node world/preview/board-space.mjs --film`. The first substitutes the renderer sources from cc4cb9c. The tests use the genuine root, two independent local charters and an isolated D1 store. The camera and picking probe only observes. Captures are in `outputs/board-space/`.

| Chrome 158 on this Windows machine | Earlier close | Enlarged close | Strategic before and after |
|---|---:|---:|---:|
| 1160 × 720, draws / triangles | 23 / 67,855 | 16 / 47,483 | 72 / 126,761 |
| 390 × 844 emulation, draws / triangles | 19 / 61,634 | 14 / 61,265 | 73 / 126,849 |

Both strategic views fit all four regions. Close views retain the same camera span. Wider spacing makes individual buildings smaller at overview. These are submitted geometries and draw calls, rather than GPU timings or physical-device measurements. The coast retained all 120 tile IDs, matching coordinates at 325 repeated perimeter corners and finite culling bounds.

- **Input** — four off-centre wheel impulses moved the original point 125.8 px on the earlier desktop view. Pinch moved it 61.4 px on the earlier phone view. Both finished within 0.01 CSS px on the enlarged board, and the animated desktop zoom stayed within 0.46 px across two runs. Translating the two-finger midpoint while zooming also stayed within 0.01 px at release. Mouse and one-finger drags followed the tested translation within 0.01 px and filed no order. Keyboard free-pan, tile navigation, reduced motion and the graphics-free strategic map were exercised.
- **Occupied district** — `node world/preview/canonical-campaign.mjs --busy-ward` built and roofed a real loft, delivered the barge, restarted and picked both cold roofs. Of 34 initial pointer targets, 33 hit the named address. The remaining 390 px tap hit the legitimate adjoining Galehaven tile at the shared approach. All loft centres and edges, neighboring fields, moving hull, sack and final cargo targets passed. Both hulls stayed within the viewport.
- **Persistence** — `node world/preview/browser.mjs --unified` verified real orders in the 2D and 3D flows, private pending timber, exactly one reopening on tide 17, and a sold barge on tide 21. `npm.cmd run test:unified-package` passed in the exact local Worker (SHA-256 `30147236fda994a2346d609ffc5a407e2b6e173b7339a5705166c5cd6d14ee35`). World rules passed 162/162 and isolated preview storage passed 9/9. Physical touch/trackpad hardware, Safari and real hosted bindings remain separate gates.

Original procedural art and placement sources for this change are `world/coast-mesh.js`, `world/jungle-mesh.js` and `world/winter-mesh.js`. The camera, route overlays and animation anchors are in `world/coast-camera.js`. No new external assets.

### Reedbank drying yard and smokehouse landing

Reproduce from the project directory with `node world/preview/canonical-campaign.mjs --busy-ward --yard-before`, then `node world/preview/canonical-campaign.mjs --busy-ward --yard-study`. Both runs use the normal shared-world root, disposable D1 and two synthetic captains. The first serves the earlier mesh from 21ce0fd. The second includes additional checks of the new canopy. The two runs retain the same orders, tide, cargo and camera for the comparisons.

Willow Hands built the drying floor at tide 8 and later paid for the roof. The physical trestles appear with the settled floor and the covered loading bay appears with the settled upgrade. Late Ferry carried salt by barge and sold it at tide 18. A separate planked threshold on the approach selects the smokehouse. The paving uses actual terrain height. The original tile remains selectable beside it. The empty handcart and bench are equipment; visible salt still comes from the existing stock and freight records.

- On Windows Chrome at 1120 × 760 and emulated 390 × 844, the original test hit 33 of 34 targets. The revised district hit all 34 and passed six additional selections, including the canopy at close and strategic zoom. The same phone tap at (170, 369) now reaches Galehaven Smokehouse. The adjoining Brass Downs field resolves separately. Both profiles hit the moving barge, unloading sack, moored bow and received bales.
- With Amber Dye Gardens selected, a 3D → 2D → 3D round trip retained tile 48. Mouse and touch drags beside the building kept the selection and returned exactly the same authenticated world state. Both profiles selected the roof after a cold restart at tide 19. Duplicate local recovery settled zero additional tides.
- The complete visual change adds 338 submitted triangles and zero draw calls on the matched views. Paid desktop close rose from 66,420 to 66,758 triangles at 12 calls, phone from 50,943 to 51,281 at 11, and overview from 130,179 to 130,517 at 69. There are no new textures or animation loops. These are browser renderer counts. Physical phones and human target recognition remain untested.
- Matched district and freight views are under `outputs/reedbank-workyard/{before,after}/`; the fixed-camera construction sequence is under `outputs/reedbank-workyard/stages/`. Original procedural art source for backup is `world/coast-mesh.js`. All 162 world tests and the unified local Worker build passed.

### Galehaven freight bids on the shared board

At tide 4 on `2dfab7b`, the smokehouse displayed a bid of 5 and had no route buttons. The captain had to leave the receiving quay to inspect a producer. The posted bid now opens the existing pan loading slip at Galehaven. Select a supplier, compare the cart and barge, then confirm the loading cost. The spot bid can move before delivery. The stall icon returns to the quay and the bent arrow discards a route quote.

- Reproduce from the normal local preview root with `npm run world:preview:campaign -- --quay-bids --capture`. Two isolated Chrome profiles founded their charters. Desktop used keyboard focus, Tab and Enter. The 390 × 844 touch profile reviewed the bid in 3D, switched to the 2D chart, and confirmed the same selection. Both used reduced motion.
- Both pans had a load and the same route forecasts. The Rose ridge cart cost 2 stores, waited three tides for dust and received 4 credits at tide 10. The Fennec barge cost 2 stores and received 5 credits at tide 8. The other captain's state stayed identical across each private filing. The scenario measures two journeys through one weather window.
- Both browsers and the local gateway closed at tide 6. Two overlapping local recoveries to tide 8 advanced two and zero tides. Another replay advanced zero; the journal was contiguous. The reopened charters saw their own cargo and receipts. At tide 11 a still-displayed tide-10 confirmation reread the market and filed nothing.
- The existing producer-side stock-race test `npm run world:preview:campaign -- --salt-counter`, all 162 world tests and `npm run build:unified` passed. Server rules, save format and order endpoint retain their previous implementations. Physical touch hardware, human discoverability and live service behavior remain untested here.
- Fixed tide and camera captures are in `outputs/quay-bids/{before,after}-{desktop,phone}.png`. Original controls and styling are in `world/regional-instrument.js` and `world/deck.css`; freight and stall marks reuse `world/item-marks.js`. There are no new external art dependencies.

### Shared-world connection recovery

- `npm.cmd run test:unified-package` builds both Worker artifacts and serves them on loopback with two synthetic Google accounts and disposable D1 stores. The first authenticated world read returned 503. The captain used **Reconnect** by keyboard, reached the founding controls on the same page and founded a charter. Missing, aliased and swapped storage all returned 503 for world reads and an HTML retry link at the root. The fixture saw three synthetic callbacks, zero browser errors, two concurrent orders, one ferry reopening, and intact legacy room and device save.
- `npm.cmd run world:preview:campaign -- --quay-reconnect --capture` closes both profiles and the local gateway, reopens the same D1 charter and reviews a Galehaven barge quote on the 390 × 844 touch chart. Browser offline mode produced zero order POSTs. Next the test delivered a confirmed POST to the real local adapter and deliberately discarded the response. The chart indicated an uncertain filing. Repeated reads recovered exactly one sealed barge order with **one POST total**. The selected quay and chart view persisted and the peer's state stayed identical.
- The status and retry control belong to the network-backed world. Recovery rereads the chart, preserves the current view and reconciles filed orders. A captain who cannot fetch the initial HTML at all depends on the browser's offline/reload screen. Local Chrome emulation does not establish physical phone behavior, real Google consent, or hosted D1 provisioning. The standing world regression suite passed all 162 tests.
- Optional evidence: `outputs/world-recovery/unconfirmed-booking-phone.png`.

### A first freight order from Harbour bearings

Reproduce with `npm.cmd run world:preview:campaign -- --first-manifest --capture`. The shared preview's ordinary root, local test account picker, charter form and D1 order handler are used. Playwright supplied the keyboard and touch input; the harness advanced the fixture's time between game actions.

At baseline `35e4a5e`, **Carry rose salt** led to a producer sheet with Ridge already highlighted, a separate **Review load** button, and four location buttons. Fennec also offered a brine-lift improvement. Choosing Barge from either yard did work. The change gives that specific lead a loading slip beside the yard. The crate, buyer's current bid and loading cost sit beside two explicit route choices. **Yard** opens all ordinary site actions. The first sheet has three buttons. Picking a route opens confirmation; opening or leaving the slip files nothing.

| Charter | Actual arrival and input | Outcome |
| --- | --- | --- |
| New merchant at tide 4 | Signed in locally, founded, followed Carry rose salt to Rose Steps, used Tab and Enter to choose the barge. Ridge forecast tide 10 with three dust holds; barge forecast tide 8. | Loaded at tide 5. Sold at tide 8 for 5 credits. |
| Late merchant at tide 9 | Founded after the first captain's sale. Followed the current offer to Fennec, used the yard exit, returned through bearings and tapped the ridge on a 390 × 844 viewport. Ridge forecast tide 12; barge forecast tide 13. | Loaded at tide 10. Sold at tide 12 for 5 credits. At baseline the same late opening instead took the barge and sold at tide 13 for 5. |

Both reduced-motion profiles filed private orders only at confirmation. Each filing left the other captain's entire view identical. Matched frames at both yards are under `outputs/first-manifest/{before,after}-{desktop,phone}.png`. The comparison establishes available actions and actual paid journeys, not how quickly a person would recognize the marks. Physical touch hardware remains untested. The 162 world tests, exact local Worker package, receiving-quay and lost-reply checks passed.

### Alder Weald grain cartway

At plot C4 a captain can spend five stores to establish a parish granary, then either keep its harvest protection or spend three stores to refit it as a packet mill. On the enlarged hex, the mill's loading siding follows the hillside, with spare millstones at the inbound end and a two-wheeled cart facing its actual depot. A laden cart at the outbound end represents a transfer recorded this tide. On the strategic chart, selecting the working mill traces the connection. Inspect freight opens the existing sailing comparison at the supplying depot. Filing requires a separate action. The first rehearsal at 1ca14ce required the late carrier to leave the map and manually select the call and source in the ledger.

| Same saved opening, tide 7 | Keeper's stores | Private grain | Tern's public rack |
| --- | ---: | ---: | ---: |
| Keep the granary | 9 | 1 | 0 |
| Refit the packet mill | 6 | 0 | 1 |

In the loopback SQLite rehearsal both captains closed their pages and the host stopped before the refit settled. On cold reopen both saw the public mill. Only its keeper saw private reserves. The late captain located the mill on the strategic chart, switched to 3D at the same site, tapped the freight control at 390 × 844, then filed with Enter. Inspecting filed nothing. The sealed filing left the keeper's complete projection identical. The load left depot 36 and reached Pearl Light at tide 10, paying three stores and two seals. Forced WebGL loss left the works ledger usable. Separate rules tests cover a parish protecting a neighboring harvest, mills competing for one empty rack, competing packet claims, funded NPC packets, and older worlds without the refit.

Run `node world/catalog/browser.mjs --mill-yard`, `npm.cmd run world:test`, and `npm.cmd run test:unified-package` from the repository. All 162 world regressions passed. The packaged loopback Chrome/Worker test recovered the legacy table and solo save, resolved two concurrent orders once, rejected all three invalid storage bindings and recorded zero browser errors. The mill-specific orders ran through the SQLite game, while the Worker gate exercised the unified root with synthetic identities.

The settled models measured 379 triangles for the stocked granary and 1,032 for the dispatching mill, one merged mesh each. The cart pose changes on settled state and adds no animation loop. These geometry counts are independent of frame rate. Physical-phone performance, human recognition and hosted play remain unmeasured. Original procedural art lives in `world/coast-mesh.js` and `world/paper-chart.js`. Local fixed-camera proof is in `outputs/mill-cartway/{before,t7-parish-granary,t7-packet-mill}.png`, with the late captain's map in `outputs/mill-cartway/phone-chart.png`.

### Four regional landfalls from the shared chart

Two fresh local fixture accounts founded merchant charters from the ordinary root on tide 4. At ae8f169 the White Reach lettering ignored a mouse click at 1120 × 760 and a tap at 390 × 844. Both captains had to find Cairnwick Station in the index and then use the separate 3D switch. Harbour bearings also covered the western coastline on first opening the chart.

The four engraved region names now open specific landmarks. Great Soundings opens Alder ferry, Ochre March opens Rose Steps, White Reach opens Cairnwick Station and Rainward Weald opens Crownleaf Loomhouse. Their chart stamps match the drawings in the lettering. The ordinary station marks still select on paper. Opening the paper overview folds the initial bearings sheet, and its original button restores it. No change to terrain, simulation, private orders or saves.

| Local Chrome task | Observed result |
| --- | --- |
| Activate each region, inspect its model, and switch back | 4/4 desktop and 4/4 portrait. The chart index retained the exact site on all eight returns. Desktop Tab and Enter reached the loomhouse. Focus landed on the destination heading. |
| Drag across the northern label | A desktop drag and an emulated touch swipe left the current selection intact. A stationary click or tap opened Cairnwick. The northern control cleared the phone index and measured at least 44 CSS pixels high. |
| Review and confirm a shipment | The phone captain selected the salt barge, switched views with the unfiled confirmation open and then filed once. Forced graphics loss exposed the ledger and paper fallback. The northern label selected Cairnwick there, and the barge order survived. |
| Exercise the existing 3D camera | Desktop eased wheel zoom reached a peak 0.34 px anchor error in the sampled run. Direct pan and phone pinch midpoint errors were below 0.01 px away from bounds. Both layouts fit the four regions and passed all 325 terrain seam checks. |

Run `node world/preview/canonical-campaign.mjs --landmarks --capture` for the browser sequence and `node world/preview/board-space.mjs --check-only` for the camera checks without overwriting previous captures. All 162 world tests and the packaged unified Worker gate passed, including legacy and solo save recovery, concurrent order resolution and storage-binding rejection. Test fixtures were disposable. This was automated Chrome input with reduced motion, plus the eased camera sample. Human discovery time, screen-reader speech and physical-phone handling remain unmeasured.

The comparable desktop and phone chart frames and the resulting Cairnwick inspections are under `outputs/chart-landmarks/`. Original SVG cuts are in `world/paper-chart.js`, with lettering and layout in `world/deck.css`.

### White Reach pitch, Fennec lift and Tamarisk reserve

On baseline `1ecdb21`, the inland pitch paid on tide 9. A second captain built a two-store pack shed that same tide. On tide 10 the salt rack held two lots while the new reserve stood empty. The lift made zero extra lots and blocked the next pitch job through tide 12.

In newly opened four-region worlds, each lining produces one lot on a clear tide between Fennec harvests. The rack gets first use. A full rack sends a cart to an empty public Tamarisk reserve if one exists. The cart reserves that slot for one tide and can finish its covered haul in dust. With both outlets full, the lift waits. A cistern feeds an empty Fennec rack in dust, while a pack shed feeds empty Rose Steps in clear weather. The builder receives no private claim. Previously opened worlds retain their original lift behavior.

Two independent local Chrome profiles played from the Worker root with keyboard at 1120 × 760 and touch at 390 × 844, both with reduced motion. The first captain booked one keg from the White Reach landmark on tide 4. The late captain founded on tide 8 and built the same shed through the Ochre landmark in both runs.

| Destination | Payment | Shared result |
| --- | --- | --- |
| Marsh Net Loft by lee cutter | 1 credit on tide 8 | Pitch reached the net works. Tamarisk stayed empty on tide 11. |
| Fennec Pans by inland packet | 2 credits on tide 9 | The salt cart appeared on tide 10. Both profiles saw the reserve filled on tide 11. The late builder filed the next funded pitch job on tide 12 and collected 2 credits on tide 17. |

The fixture advanced due tides. Players booked through the normal confirmation controls. Reload preserved the shipment and stored lot. Each sealed booking left the opposing captain's returned chart unchanged. With a vacant Rose rack, a separate equal-tide comparison found one loadable Rose lot on tide 12 in the served world and zero in the old-world control. Restoring the in-transit state and resolving to the same cutoff reproduced the whole world. Tests cover dust, full and missing reserves, harvest collisions and priority for an empty Fennec rack.

Run `npm.cmd run world:test`, `npm.cmd run test:unified-package`, and `node world/preview/canonical-campaign.mjs --lift-reserve --capture`. Add `--coastal` to the final command for the alternative. The booking, cargo route, cart and stored salt are captured in `outputs/tamarisk-pitch/`. Original cart geometry is in `world/coast-mesh.js`. Human preference, physical-phone handling and balance under sustained competition remain unmeasured.

### Packaged 3D opening and cold freight return

On the initial candidate from `f05f0f0`, both browser profiles and the Worker could close before loading. The same captain's pitch booking survived in D1, but the reopened map offered no way to review or withdraw it at the visible location. The same loss of context occurred aboard a cutter at Warden Steps after two quiet tides. The map now uses the captain's current freight position or sealed source when the first chart arrives. An actionable return report still takes precedence. The pitch desk names the actual filed course. Returning to the map issues no order.

Run `npm.cmd run test:unified-package` from the checkout. It builds the ES module, puts both exact origins on loopback, and exercises native HTTPS redirects with an isolated synthetic issuer. The 1160 px desktop and 390 px touch profiles share disposable D1 storage. The test opens an existing tide-15 world, founds two charters, pans and selects by keyboard, follows the White Reach chart landmark into 3D, confirms a freight order and returns after both contexts and workerd close. The fixture advances time by making saved deadlines due. All settlement still goes through player reads in the packaged Worker.

| Local check | Observed result |
| --- | --- |
| Ice forecast, booking, return | Four held tides for the sled. The booked lee cutter reappeared at Cairnwick after restart, at Warden Steps after a later reload, and delivered one credit at the loft on tide 21. The other account saw neither the sealed order nor the receipt. |
| Concurrent settlement and map switching | Two simultaneous timber orders opened Alder ferry once. Further reads preserved the journal and freight account. Switching between 3D and 2D preserved selection and world revision. |
| Historical rollback | Local predecessor source `e406852` created the table and solo save. After playing the unified candidate, that predecessor reopened both using only the table binding. Returning to the candidate preserved world, charter and journal rows. Missing, aliased and swapped bindings each failed closed. |

Candidate Worker SHA-256 `9079dbb897533f6785233a4e63abd0c0eef8affa1e006836a36b3ad0173d9f97`. For the returned yard capture run `node tests/unified-package.mjs --capture` after building, then open `outputs/unified-package/resumed-pitch-booking.png`. All 164 world tests and the separate two-captain Tamarisk browser campaign also passed.

**Hosted release gate.** The package needs an independently bound world D1 and separate migration targeting alongside the existing match/account database. The historical rollback here uses local source and fixtures. Hosted bindings, hosted backup/restore, live Google consent and a deployed rollback need separate validation. This rehearsal exercises on-visit catch-up only. Phone input is Chromium emulation.

### Crowded-world late entry

Run `node world/crowded-freight.mjs` for the bounded campaign study, or add `--rows` for each pairing. Six starts span tide 30 through 73, varying ice, dust, flood, and landing-policy tie breaks. Each coast has two ordinary NPC kingdoms, a territorial crown, two freight companies, and an early trading house. That house pursues salt, pitch or rope for 26–42 tides. A new merchant then pursues each of those three preferences from a copy of the same save, switching to another paying route when the preferred trade is unavailable. Every booking uses the captain's own chart and ordinary order resolution.

For each of the 54 entries, compare 24 tides with the early house active versus filing no further orders. Its previous holdings, cargoes and budgets persist in both copies. A third, same-calendar control lets the original four captains refrain from filing throughout the head start and then starts their normal policies at entry. NPCs continue in all cases. The latter measures the combined history of the fleet, not the effect of one leader in isolation.

| Result after the bearings change | First three starts (27) | Other three starts (27) |
| --- | ---: | ---: |
| First market payment by eight tides | 23 | 24 |
| First payment delayed by ongoing leader orders | 0 | 0 |
| First payment delayed versus the quiet-history control | 9 | 13 |
| Lower gross 24-tide receipts with the leader active | 12 | 13 |

Early houses first earned credits in 3–5 tides. Late salt-first and pitch-first captains had median 4 tides to payment, rope-first 6. All were paid within 14 tides. Gross receipts measure sales and omit costs. These are related scripted branches of 18 opening states, not independent human playtests or evidence about coordinated denial across many accounts.

The slowest entry had genuine scarcity. Against the rope-first house on tide 73, Fennec's pitch berth and the net boat were already booked, the loft had no berth, the ferry rack was full and the smokehouse bid one credit for salt costing two to load. The late captain's first market payment took 14 tides even when the leader stopped filing. Taking an available coastal relief commission instead gave a first service delivery after five tides, with standing and stores counted separately from market credits. At the six-hour cadence, 14 tides is 84 hours. That remains a substantial wait for a player committed to earning credits.

**One bearings change.** Seven active branches exposed an available inland pitch berth while the coastal berth was unavailable. The original northern shortcut disappeared in these windows. The same slot now offers the Fennec packet when a yard can legally book it, with fare, destination and tide on review. Prices, production, capacities and save formats are unchanged. Before and after the edit all 54 branches paid and the worst wait stayed at 14 tides. The number earning within eight remained 47. The existing policy consults live bearings for side jobs, so individual later receipt totals can change.

Run `node world/preview/canonical-campaign.mjs --crowded-freight --capture` for the player flow. The test seeds a disposable local Worker/D1 with the actual earned tide-73 pitch-leader state. Incumbent orders are scripted during preparation, ordinary NPCs continue, and the entrant uses touch controls. Baseline exposed zero shortcuts for the legal packet. On the same state a 390 px profile selected the packet, explicitly confirmed, reloaded its keg on tide 74 and received two credits at Fennec on tide 78. The other profile's chart was identical across filing. See `outputs/crowded-freight/late-bearings.png` and `late-pitch-offer.png` in the same directory. All 164 world tests and the unified Worker rollback/restore gate passed. This checks discoverability of one action and exact settlement, not the time a human needs to notice it.

### Relief during the crowded-market opening

At the rope-led T73 start (seed 6823), a new merchant's bearings previously listed a landing and a salt bid of 1 against a load cost of 2. They did not show coastal commissions, even when a funded job became available at T75. The bearings now offer inspection of relief quays when the regional alternatives shown there have little return. A storm forecast opens a lookout, not an order. An eligible short passage opens the existing dock instrument with the quoted origin, course, loading cost, estimated arrival, store bounty and expected standing. The player files separately. Bearings can also locate their own filed or loaded packet. The same salt exchange remains available.

- **Scripted policies.** Run `node world/crowded-freight.mjs`. Across 18 six-incumbent histories and 54 late-entry strategy runs, 47 received market credits within eight tides. Three strategy runs on the rope-led T73 history first received cash after 14 tides whether they accepted relief or waited. When their freight policy had no order, filing the packet yielded the first useful receipt after five tides. Across all starts, counting the service branch on the seven slow starts, 50/54 received stores/standing or market credits by eight tides, and the slowest first receipt was still 12 tides. This counts observed deliveries, not estimated sailing times or passive income. The full pre/post `JSON.stringify(study())` SHA-256 was `0534c7e011eea145559a4df4035060aaf726c4fd1b6fca9231eafbc0134b5178`.
- **Local browser.** Run `npm.cmd run world:preview:campaign -- --crowded-freight --relief-entry --capture`. Two isolated Chrome contexts entered the local Worker with disposable D1. The 390 × 844 reduced-motion entrant founded at T73, inspected the forecast with no filing control, then opened the T75 Reed Yards commission by keyboard. A tap filed the 1-store outer passage; the other profile's entire state was identical before/after filing. Reload at T76 retained the loaded crate; Bearings found it again. T78 delivered 3 stores and 2 standing, opened bonded storage and generated zero trade credits. The purse of 11 includes ordinary income. The captain spent stores on a landing; both profiles saw tile 28 in their possession at T79. The comparison does not imply this landing required the delivery. Captures: `outputs/crowded-freight/relief-terms.png` and `outputs/crowded-freight/relief-received.png`.
- **Evidence boundaries.** Market strategies continue filing throughout the simulation; the browser starts from the same busy save and leaves its earlier human seats on standing policies. The newcomer’s taps, Enter, reload and order settlement are real browser actions under automated control. No physical-phone, unprompted human discovery or hosted timing inference.

### A working dray beside the Tamarisk pack shed

Two captains entered the normal local Worker/D1 world. The first booked the Fennec pitch packet. A later arrival built the Tamarisk pack shed for two stores. Both settled at T9. At T10 the full Fennec rack sent one real salt lot to the empty reserve, due T11. Taking the coastal cutter from the same opening produced no reserve shipment. The receipt, public stock and later paid pitch job use the existing rules.

The earlier renderer baked the laden cart into the well mesh. Even a ray that hit its salt packs selected the building. The dray now has a separate mesh, carter, folded teal cover and wheel track beside the ramp. Its 950 ms motion depicts the final turn into the yard when the captain witnesses dispatch. On a fresh load or reduced-motion view it stands on the track while that public cargo is in transit. Actual receipt removes the cart and moves the pack onto the shed skid. Selecting the cart shows one public lot and its receiving tide; the inspector can switch to the yard using the keyboard. A view switch retains the same Tamarisk selection, and arrival returns an open cart inspection to the yard. No new save fields, goods, private information or orders.

Run `node world/preview/canonical-campaign.mjs --lift-reserve --dray-yard --dray-before --capture` and then `node world/preview/canonical-campaign.mjs --lift-reserve --dray-yard --capture --dray-film`. The first substitutes the three shipping client modules from b975532. The same inputs drive the four-region game both times. The tests observe real scene projections and dispatch actual mouse, touch and keyboard input. `--lift-reserve --coastal` runs the alternate booking.

| Chrome 158 on the local Windows PC | Before | Current |
| --- | --- | --- |
| 390 px distance between load and roof targets, close / medium | 116 / 75 px | 220 / 142 px |
| 1120 px distance between those targets, close / medium | 138 / 88 px | 262 / 167 px |
| Distinct cart selections in four viewport/zoom trials | 0/4 | 4/4; roof separately selected 4/4 |
| Desktop close draw calls / triangles | 5 / 19,037 | 6 / 19,246 |
| Phone close draw calls / triangles | 4 / 18,235 | 5 / 18,444 |
| Desktop zoom draw interval, median / 90th percentile | 16.7 / 33.3 ms | 16.7 / 33.3 ms |
| Emulated phone zoom draw interval, median / 90th percentile | 33.3 / 33.4 ms | 33.3 / 33.4 ms |

Five samples per viewport through close-to-medium wheel zoom checked projected geometry, including the cart, canopy, loading ramp and supports. The final placement left at least 3.2 px of separating space along the wheel-track normal and at least 72 px of screen margin at those samples. The first approach failed this clearance check and was moved forward. Cursor drift at the roof was 0.19 px on desktop and 0.26 px at phone width. Pan issued no order, and settled reduced-motion views drew zero additional frames in 350 ms. Results are local headless Chrome observations; arbitrary camera positions, human finger accuracy, hardware Safari and other GPU performance are unmeasured.

Original procedural model and lane: `world/coast-mesh.js`. Staging and motion: `world/coast-camera.js`. Selection and controls: `world/deck.js`. Matched frames live under `outputs/tamarisk-dray/{before,after}/` (`phone-close.png`, `phone-medium.png`, `desktop-close.png`, `desktop-medium.png`). The real T9–T10 viewport recording is `outputs/tamarisk-dray/after/salt-dray.webm`.

### Reedbank cart road from Amber to Rowan

From Galehaven Smokehouse, visit Amber Dye Gardens. With a drying floor in place, **Survey Rowan Roads** frames the two neighboring parcels together. The string, corner posts and porch ridge show where the cart road and weighing bay would go. **Review roof at Amber** returns to the existing priced order. Touring the survey is free. The completed cart road has a timber crossing at the tile boundary and ends at the weighing porch. Growth leaves the river bend, cottages, floor and public land ownership in place.

Two real local Chrome profiles used the canonical Worker/D1 campaign. Each branch starts with the same actions through tide 13, including two paid salt deliveries. At tide 13 the 390 px captain surveyed the neighboring parcel while the other profile kept its own view. Neither account’s state changed on inspection. Only one branch filed the roof for 1 store and 2 trade credits. Both profiles and the gateway closed before tide 14. Two concurrent local advances applied the single due tide once, and replay applied zero. Reopened profiles agreed on the completed stage.

| Same tide and camera | Keep the drying floor | Roof the loft |
| --- | --- | --- |
| Public capacity at tide 14 | 6 racks | 7 racks |
| Rowan Roads | Bare verge | Graded cart lane and open public weighing porch |
| Later captain’s Rose Steps barge sale at tide 18 | 5 credits | 5 credits |
| Location of the first load shown on reload | Existing yard | Occupied Rowan weighing bench |

The upgraded run selected both distinct roofs using desktop mouse clicks and 390 px touch taps (4/4). The wheel zoom moved the projected roof point by 0.34 px at desktop width and 0.27 px at phone width. Dragging away left the inspector closed and both game states unchanged. The desktop captain also navigated the survey and booking controls with Enter. Both profiles used reduced motion. These are automated local desktop Chrome and touch-emulation checks. Physical-phone finger accuracy and live hosting still need separate verification.

Reproduce with `node world/preview/canonical-campaign.mjs --rowan-road=floor --capture` and then `node world/preview/canonical-campaign.mjs --rowan-road=roof --capture`. Matched views are under `outputs/rowan-cart-road/` as `floor-T14-desktop.png`, `roof-T14-desktop.png`, the corresponding `-phone.png` pair and `private-survey.png`. Authored geometry and materials live in `world/coast-mesh.js`; survey staging and framing live in `world/coast-camera.js`. No additional texture or model files are required.

The world regression suite passed 164/164. `npm run test:unified-package` built and exercised the exact local Worker package with two concurrent orders, a delivered pitch voyage, restored legacy table and solo save, three rejected storage bindings and zero browser errors. The construction-specific comparison above ran on the local canonical Worker preview.

### Alder Downs and the alternate Weald landing

On 802b16d the held gate was partly hidden by orchard trees, and its inspector gave a newcomer no way to survey the Weald. The late captain's successful browser route actually used the ledger's numeric target selector each time. The gate now occupies its own patch of cart track. Painted leaves bar the approach under settled ownership and fold along the track when the title is common. Its inspector sits below the gate on a 390 px display. **Inspect Weald bid** appears for a visitor facing a held Downs when their own current routes and stores support a viable Weald bid. Inspection selects the destination and quotes crew and stores; filing still takes a separate action. Title is public. Supply of another kingdom, watch placement and sealed orders are private.

| Same tide-7 start and late captain | Keep the posted Downs | Return the Downs to common use |
| --- | --- | --- |
| Incumbent at tide 8 | 9 stores, 1 upkeep | 10 stores, 0 upkeep |
| Direct late landing | Three crew repelled at tide 10 | One crew took a supplied Downs at tide 9 |
| Alternative or next choice | Five-store Weald bids at tides 12 and 15 met the Heather League. At tide 17 the late captain held a supplied Weald while the incumbent still held the Downs. | The new holder could keep the title, or review a handback that would save them zero upkeep at their size. |

Both branches closed both browser profiles and restarted the local SQLite game process across the sealed decision. The opposite account's response stayed identical when the rival filed. Mouse wheel and drag issued no order or selection. The late captain used real taps to inspect Weald and file a separate bid; the bid control had a 44 px or taller touch area. Keyboard chart inspection with WebGL disabled selected the same five-store, three-crew bid. The owner could file and withdraw a handback through the graphics-free chart.

A separate scripted tide-7 sweep held the same incumbent and watch fixed and excluded the Downs from the entrant's bids. Using only public quotes and their own stores, captains from quays 4, 20 and 8 secured a supplied alternative at tide 8 and the Hearth entrant at tide 10. These are the four offered quays in this fixture. The sweep tests reachable starts; it does not establish balance for other world histories or human players. No rule or save format changed.

Reproduce with `node --test world/downs.test.mjs`, `node world/lost-harbour-browser.mjs --downs --hold` and `node world/lost-harbour-browser.mjs --downs`. Compare `outputs/alder-gate-trial/held.png` and `common.png` at tide 8, or inspect `weald-bearing-phone.png` for the tide-11 bid. Original gate art is in `world/coast-mesh.js`. Regressions passed 165/165 world tests and `npm run test:unified-package` with a preserved legacy room and solo save, two concurrent orders, three rejected storage bindings and zero browser errors. The package check used local Worker/D1 and synthetic sign-in. The territorial browser runs used local Chrome with reduced motion and emulated touch.

## Red Notch • the rutted road and the dust tide

Four regional inspections used one new merchant, tide 4 and a vertical camera span of 5.0 world units (within 0.02). Galehaven has the striped beacon above its working shore. Cairnwick has the pitch station, iced roof and fir shelter. Crownleaf's shaded loom and riverbank read together. Rose Steps has recognizable stepped salt pans, but following its actual ridge route ended at three stone teeth, a flag and airborne lines. Nothing on the ground showed which way a train passed through the notch. The change concentrates on that break in the Ochre journey.

The same Red Notch now has a high sandstone brow and a low, staggered spur with wheel ruts between them. Drifting sand crosses those ruts during the existing dust weather. Static relief works in reduced motion. The Rose Steps booking arm still answers the separate question of what a load filed now will encounter.

| Tide at inspection | What is on the ground | Ridge booking from Rose Steps |
| --- | --- | --- |
| 4 | Clear wheel ruts | Arrives tide 10 after three held tides |
| 6 | Sand over the tracks | Arrives tide 10 after one held tide |
| 9 | Clear wheel ruts | Arrives tide 12 directly |

The desktop run founded a captain and used keyboard controls to go from the strategic chart to the crossing. The 390 × 844 run used taps. Both used real wheel events to match the camera span and reduced-motion Chrome contexts. Inspecting the crossing left the order slot empty. In independent runs from tide 9, one player confirmed ridge freight and the other confirmed a barge. The loads left Rose Steps on tide 10 and sold at Galehaven for five credits on tides 12 and 13 respectively. Time advanced using the disposable local test clock.

At the fixed desktop camera, WebGL submitted 17,273 triangles before, 17,633 after in the clear and 17,777 after during dust. Phone counts were 5,995 before, 6,355 clear and 6,499 during dust. Draw calls stayed at 3/4 on desktop and 2/3 on phone (clear/dust). These are scene submission counts in local headless Chrome; frame times on physical devices and unaided recognition by a first-time player remain unmeasured. The static drifts introduce no animation loop. All changes are confined to rendering and local QA.

Run `node world/lost-harbour-browser.mjs --sightlines` and repeat with `--phone`. Add `--survey` to either to render the 917b1ea baseline against the same game. See `outputs/notch-crossing/regional-survey.png`, `outputs/notch-crossing/crossing-comparison.png` and the full-resolution `before` and `after` frames in that directory. Local regression commands are `npm run world:test` and `npm run test:unified-package`.

This revision passed all 165 world tests. The packaged local Worker recovered the legacy room and prior solo save, accepted two concurrent orders, settled one ferry opening, rejected three incorrect storage bindings and reported zero browser errors. The packaged route exercise used White Reach; the Red Notch capture and paid bookings above used the normal local game server.

## Harbour Register in the unified local world

Previously the admin workshop wrote editions for a standalone SQLite game. A newly created D1 world from the normal local launcher did not pin those edits. The opt-in named register world now uses the same 3D homepage, server-verified fixture sessions, private orders and D1 settlement as the regular local game. It opens the shared register behind explicit terminal approval. Startup snapshots active definitions once for a new world. Opening a named world with existing state preserves its edition, receipts and orders.

| Local browser operation | Observed result |
| --- | --- |
| Inspect the five shipped definitions | Salt, pitch, hawser, estate granary and Reedbank works all appeared. Salt's draft label, crystal mark and one-provision loading cost stayed private until activation. |
| Author Sailmakers’ Hall | Selecting the same model for both stages disabled saving. Direct submission returned a specific duplicate-upgrade error with no stored change. The Amber Dye Gardens plan fit one tile and previewed actual trestles (578 triangles) and hall (1,050). A second plan for the same alternate slot could save a draft but could not activate. |
| Build as the ordinary captain | Paid freight unlocked the floor on tide 9. The captain filed its roof before retirement. Cold reopening preserved the sealed order, and the roof settled on tide 14. Total public rack capacity was seven. A later restart preserved the building and credit balance. A newly named world omitted the retired plan. |
| Retire a good in transit | Juniper cure resumed aboard the same captain at the slip after restart. Retirement left the in-flight barge eligible to sell on tide 8 for four credits. Delivery supplied one curing lot. The older salt-only coast preserved its five-credit receipt; a newly founded coast omitted Juniper cure. |
| Use the exact packaged Worker | A disposable isolated world initialized with the actual published construction edition showed Quayside salt, the crystal mark and the one-store confirmation. The packaged register endpoint returned 404. Concurrent orders, legacy table and solo-save recovery, incorrect binding rejection and synthetic sign-in passed, with zero browser errors. |

The UI runs used local Chrome with reduced motion, independent captain profiles and 390 px emulation. Editor reads and activation by an ordinary signed-in captain returned 403. Anonymous reads returned 401. The terminal grant is session-scoped. The local authoring service and its register database stay outside the Sites artifact. Live Google consent, hosted admin roles and physical-device input were outside this run.

Run `npm.cmd run test:register-world` for the browser cases. Run `npm.cmd run world:catalog:test` for field and edition invariants. Local evidence is in `outputs/unified-register/register-to-world.png` (editor, settled floor, settled roof) and `outputs/unified-register/packaged-market.png` (the normal captain's quote). The marks and models reuse the existing original library.

### Harbour Register whole-parcel inspection

From the local checkout, run `node tests/register-footprint.mjs` and `node --test world/catalog/catalog.test.mjs`. The browser check opens two signed-in synthetic captains on a disposable loopback world. Only Cairn receives the existing operator-approved register session. Keyboard and emulated touch select Rose salt and Reedbank salt works. The player logbook shows the same labels and marks. The register identifies the salt sling and both models on the one-tile Reedbank parcel. Opening and dismissing the mark picker returns focus to its summary.

On the original renderer at `e69b619`, the 300 × 200 preview clipped the drying floor on three edges and the roofed loft on four. At 1100 and 390 CSS pixels, the revised view retains at least six canvas pixels on every side. Floor and roof still draw 624 and 1,375 triangles respectively at one shared scale. Matched browser captures are in `outputs/register-footprint/{before,after}/{1100,390}.png`. The ordinary captain received HTTP 403 for the desk, definitions and model-preview script. The two browser contexts made zero mutation requests during inspection and the catalog records were identical afterward. Local Chrome emulation only. The test closes its browser and preview and removes only its generated fixture.

### What a landing bid puts at risk

Run `node scripts/build-sites.mjs --unified`, `node tests/landing-stakes.mjs` and `node --test world/downs.test.mjs`. Each browser branch has its own local packaged Worker and disposable D1. The first merchant founds at Hearth. The second arrives at tide 10 and pays for three landings on the approach. At tide 13 this captain has seven stores, one upkeep and two reachable alternatives. Before this pass, both views gave the total and a guard warning but left the rule about paying for a failed attempt in the logbook. The existing landing inspector now breaks the bid into fare and crew beside the filing button and states the risk there.

| T13 order | Cost | T14 title | Stores after income and upkeep | Upkeep |
| --- | ---: | --- | ---: | ---: |
| Heather Roads, two crew | 5 | Heather League holds | 5 | 1 |
| Heather Roads, three crew | 6 | Entrant gains a supplied pass | 3 | 2 |
| Neutral Pearl Roads, one crew | 3 | Entrant gains a supplied holding | 7 | 2 |

The baseline and revised package produced identical outcomes. Keyboard and 390 px touch emulation reviewed prices in the 2D chart and default 3D board with zero inspection POSTs. Each deliberate filing sent exactly one order. The first captain's state response remained identical across the sealed filing and showed the public title after settlement. The observer independently inspected the held pass on the chart. The screenshots in `outputs/landing-stakes/{before,after}/heather-390.png` show the same two-crew bid. These are scripted local Chrome runs with reduced motion, not a physical-device or unaided comprehension study.

### Consolidated board and older-world checkpoint · d82474d

Reused the existing local unified Worker, SHA-256 `e14c82754b7e4e378158a791d6f4c02029f431ab2177c2d93176ba9f8b240043`. All three checks ran sequentially against disposable D1 and synthetic accounts. Set `$env:CROWNREACH_QA_OUTPUT` to a fresh local output directory for the landing captures.

- `node tests/landing-stakes.mjs` — A late merchant compared Heather and Pearl Roads, chose crew in 3D, carried the selection and price through 2D and back, and explicitly filed in 3D. On tide 14 the NPC repelled the five-store bid, the six-store bid won the pass, and the three-store neutral bid took Pearl Roads. Three filings produced three order requests. Inspection produced zero.
- `node tests/reedbank-inspection.mjs` — After browser reload the salt carrier opened on the Sirocco Slip cargo inspector. Closing it exposed the locator for the returning Rose Steps shipment bound for Galehaven. The independent builder had no such locator. Both captains selected the finished salt loft and Rowan weighhouse across views. The selected cart road and keyboard focus survived the next tide refresh. Zero browser mutations during inspection at desktop and 390 px.
- `node tests/kit-save-reopen.mjs --candidate-read-only outputs/windows-playtest/editions/d085ef00ff62/Crownreach-Windows-x64.zip` — The older packaged Worker created a synthetic coast and a sealed Fennec barge order. Following a cold Worker switch, the candidate reopened both identities, preserved order privacy and left all world, charter and tide rows identical.

Local gate passed. The same-origin public release still needs a supported isolated world database binding or supported equivalent, authorized backup/restore and rollback proof, and end-to-end Google-only sign-in and rejoin with independent real accounts. Always-on tides also need a verified authorized unattended writer. The tests establish visitor-driven settlement, synthetic identity and emulated touch only. Screenshot from this run: `outputs/checkpoint-d82474d/20261203-124620/heather-390.png`.

### Reedbank to Rowan district growth

Run `node scripts/build-sites.mjs --unified` followed by `node tests/rowan-yard.mjs`. The test takes three disposable local Worker/D1 worlds through the same two early barge sales and a paid loft floor. One builder stops there. In two branches the builder pays for the roof, which already connects the Rowan Roads weighhouse. An independent carrier makes the third sale in the stocked branch. All comparisons are at tide 15.

| Settled orders | Public market capacity | Salt stock | What the district camera shows |
| --- | --- | --- | --- |
| Floor and third sale | 6 | 1 | Stock at Reedbank, untouched Rowan landing |
| Roof, no third sale | 7 | 0 | Cart road, weighhouse and empty receiving skid |
| Roof and third sale | 7 | 1 | Same road and buildings, two bound sacks representing one public lot on the skid |

The synthetic captains filed orders through the packaged Worker API. After closing and reopening each Worker, the builder used keyboard input at 1120×760 and the carrier used emulated touch at 390×844 to visit the site from the chart. Both saw the same settled market and district. All six inspections used reduced motion, generated zero POST requests and left the captain view unchanged. `node tests/reedbank-inspection.mjs` also verified road selection and focus through a tide refresh. All 12 regional trade tests passed.

At the same district camera the public lot moved from beneath the eaves onto the cart lane's receiving skid. Comparing empty and stocked screenshots in the center half of the viewport horizontally and the middle third-to-three-quarter vertically, the number of pixels differing by more than 32 in any RGB channel rose from 266 to 951 on desktop and 332 to 1,182 at phone width. This measures visibility in screenshots. Unaided player recognition and a physical phone remain untested. No new draw loop, asset download or settlement rule. Original procedural art: `world/coast-mesh.js` (`weighhouse` and market cargo geometry).

Matched baseline captures are in `outputs/rowan-yard-fQVWM6/`. The new captures and the annotated three-stage contact sheet are in `outputs/rowan-yard-uvLf5V/`.

### Tamarisk fitting plans before commitment

At the tide-7 pack shed the old gallery and derrick choices used the catalog's canvas hall and sail trestles. Their terms were correct, but neither picture identified the arched windbreak or suspended cradle a player would actually build. The two new original elevations in `world/regional-instrument.js` show those silhouettes on the choice buttons and the selected confirmation. The preexisting cue, terms, cost and eligibility still come from the regional rules. These static SVG drawings require no extra scene geometry or artwork download.

Run `node scripts/build-sites.mjs --unified`, `node tests/tamarisk-shed.mjs --plans` and `node --test world/regional-trade.test.mjs`. Three separate disposable local Worker campaigns reached the same legal choice. A second captain filed the pack shed, compared a fitting and backed out by keyboard or touch. Neither preview issued a write or changed either captain's state. Focus returned to the originating button and both targets were at least 44 px tall at 390 px. During each 300 ms reduced-motion review sample, the board rendered zero additional frames. Both actual confirmations showed the two-store permanent commitment. After a cold restart the builder recovered the sealed order, the observer still saw the basic shed, and both saw the settled fitting at tide 8 or later.

Two player bookings emptied Rose before the tide-14 dust. The basic shed retained its reserve and left zero lots on the rack. The gallery released the reserve and left one. In the separate clear-weather case, a single booking left one lot before tide 19 and the derrick topped up to two. All 12 trade rule tests passed. Actual local Chrome screenshots at the same tide and phone camera: `outputs/tamarisk-plans-XbGvMN/gallery-choices.png` (baseline) and `outputs/tamarisk-plans-mzeyCJ/gallery-choices.png` (new). The latter directory includes both reviews and the observer's settled desktop views. Scripted profiles and emulated touch do not establish unaided human recognition or physical phone performance.

### Blue Gate and Red Notch route comparison

At tide 6 on source 3736760, the public crossing marks said the ridge cart would wait one tide and the sled would cross on schedule. They omitted the destinations and comparative ETAs. The paper chart and wide 3D mark now read the public course forecasts for both approaches to the same destination. Opening Red Notch shows the same comparison on its existing inspector. Blue Gate already has two interactive arrival controls, so its forecast keeps the short ice condition. The renderer and route calculations are unchanged.

Two independent Chrome profiles inspected both crossings with desktop keyboard and emulated 390 px touch, using reduced motion. Galehaven's ridge and barge both forecast T10 despite the dust hold. Marsh Net Loft forecast T9 by sled and T10 by cutter. Both clients saw the same public marks, with zero mutating requests during inspections, zoom and pan; only deliberate order confirmation submitted a booking. The other captain's state stayed identical when the order was sealed. The Blue Gate close view rendered zero additional frames during both stationary 300 ms samples. Separate packaged Tamarisk campaigns confirmed a pitch shipment from White Reach to Fennec paid two credits, and that the salt cart reached the well at T11.

Reproduce with `node scripts/build-sites.mjs --unified`, `node tests/passage-signals.mjs --capture`, `node tests/tamarisk-shed.mjs`, and `node --test world/winter.test.mjs world/regional-trade.test.mjs` (29 passing). This run's actual chart and port screenshots are in `outputs/passage-signals-RBlzw7/`. The tests cover named route inspection and reading the values in local Chromium. Human recognition and physical-phone behavior remain unverified.

### Fennec Pans, from an empty rack to the first sale

On 16a4bcb, loading the one public lot left the visitor looking at “0 loads” and “Outfit brine lift”. The ordinary scheduled harvest was missing from both the stock field and the chart. The new empty-stock reading gives the next ordinary pan harvest from the existing production calendar. The chart skid carries one bale per public lot, and its title and index entry describe the same rack. A custom outlet offering a different good gets no ordinary salt harvest promise.

Run `node scripts/build-sites.mjs --unified` and `node tests/fennec-harvest.mjs`. Two independent profiles used the local packaged Worker. A keyboard booking sent the initial lot by barge from Fennec on tide 4. At tide 5 the 390 px visitor saw an empty rack and a tide-7 pan harvest with the load action disabled. Returning from the wide 3D Ochre landmark preserved Fennec. At tide 7 one load was ready, the rack mark filled, and loading was enabled. The carrier received five trade credits from Galehaven at tide 8. The observer saw neither the sealed order nor personal cargo. Across both profiles the only browser write was the explicit booking. Both 300 ms reduced-motion close-view samples added zero frames. All 29 regional trade and winter rules tests passed. A physical phone and unaided human comprehension have yet to be tested.

Matched baseline `outputs/fennec-harvest-9GA99p/pan-T5.png`; final `outputs/fennec-harvest-3g9qsL/{empty-chart,pan-T5,pan-T7}.png`. The new original cartographic rack is in `world/paper-chart.js`; the existing inland 3D terrain and worksite art are in `world/coast-mesh.js`.

### Open 3D game across a brief connection loss

Build the local shared-world Worker with `node scripts/build-sites.mjs --unified`, then run `node tests/well-reconnect.mjs`. Two synthetic captains open Tamarisk Well in Chrome. The test holds an older state read across a browser offline/online transition and moves only the due time in disposable D1. The second captain's ordinary request settles a pack shed while the first still sees tide 4. On 7fb1516 the online event got lost behind the old read and the unavailable notice was still showing 3.5 seconds after that read finished.

The recovered captain sees tide 5 and the pack shed, with the same selected well and camera position and projection. The attempted offline confirmation sends zero orders. A fresh, deliberate confirmation files one storm-gallery order, which settles on tide 6. The strategic chart retains the well selection. The browser visibility guard is exercised over 61 real seconds with an emulated hidden document. This fixture uses browser offline events and a controlled local response delay; mobile radio transitions, real hosted service and browser process suspension require separate testing.

### Kingfisher Bend relay and Cairnwick Station

At tide 7 a privately loaded seine canoe pauses at Kingfisher Bend. The old landing reused a loom beater, misleading at a handoff site. The original split-cane hood and two stored paddles now leave the loading side open. Both are static furniture in the existing pickable mesh. Cairnwick's kiln, pitch rack and snow-pine silhouette already distinguished its productive role. At whole-world scale the receiving route and regional geography still carry the reading; the paddle blades resolve only at inspection distance.

Build with `node scripts/build-sites.mjs --unified`, then run `node tests/relay-landings.mjs`. Both captains opened the real local Worker; only the carrier saw its private canoe. The hawser reached Marsh Net Loft on tide 8 for one credit. Desktop keyboard and 390 px touch activated the chart landings, and a direct tap on the new roof selected the relay. Inspection sent zero orders. The same-camera, same-tide captures are in `outputs/relay-landings/{before,after}/` (baseline d54cc91). The default and overview cameras matched before/after, including the different native close spans at each site. The relay gained 64 submitted triangles. Calls stayed 9 close / 55 wide on desktop and 5 / 70 at 390 px. All eight sampled reduced-motion views showed zero extra frames in 250 ms at rest. These are Chrome emulation and renderer counters; unaided recognition and physical phones are unverified. The canoe still appears to sit well up the sandy bank; inspect the alignment between the modeled shoreline and its existing legal berth in a separate pass.

Original procedural art: `world/jungle-mesh.js` (`bendLanding`, reuses `world/coast-mesh.js`). No external models or textures.

### Kingfisher Bend canoe berth

On the packaged local Worker, a captain braided one hawser at Sedge House and filed the seine route to Marsh Net Loft. On tide 7 the previous model lay on the sand beneath the shelter. The private canoe now moors lengthwise at the western waterline and a plank walk connects it to the existing deck. Its first departure segment follows the bank into the existing channel. The public Heather League packet retains its own berth. The 390 px close view fits the boat and the walking surface in the same shot.

Build with `npm run build:unified`, then run `node tests/bend-berth.mjs`. Two disposable captains per viewport opened the packaged root in local Chrome. The carrying captain saw the same moored coordinates at close and whole-world zoom and on cold page reload. The witness saw no private canoe at either scale. Keyboard chart inspection, desktop mouse and emulated touch selected the docked landing and the moving load's recipient. Inspection issued zero POST requests. The same shipment paid one credit on tide 8. The default reduced-motion view showed the settled pose, followed by a cold reopen with motion enabled for the departure. Native phone hardware and recognition by human players were outside this test.

Six points around the docked hull intersected the above-water bank on `b9572f9`; all six cleared it after the change. The final run found zero bank intersections across 23 desktop and 11 portrait departure frames near the relay. The distance between the saved berth and the first rendered departure frame was under 0.002 world units on both. These are sampled renderer measurements for the seine run. The upstream arrival and the meander's onward trip were not separately played end to end. The existing Rainward and White Reach suites passed 39/39.

The matched 1120 × 760 files are `outputs/bend-berth/{before,after}/docked-desktop.png` and `departing.png` in those folders. The portrait captures are `docked-390.png`; portrait framing intentionally widens when the captain's own canoe is present. Original procedural art and alignment live in `world/jungle-mesh.js` and `world/coast-camera.js`. The walk uses the existing terrain batch and materials.

### Sedge House to Alder or Marsh through Kingfisher Bend

Two matched, disposable packaged Workers started with a merchant already present. A second merchant joined on tide 5 and used the Sedge House controls to commission one hand-laid hawser. Each run previewed and cancelled both destinations before confirming one. The commission cost one store and one local bast bundle (the yard went from three bundles to two). Dispatch cost no additional stores. Stock and the tide were held equal across runs.

| Booking at tide 6 | Tide 7 | Tide 8 | Tide 9 receipt | Independent captain’s public view |
| --- | --- | --- | --- | --- |
| Reed ferries to Alder | Loaded at Sedge | Kingfisher Bend | +2 credits | One hawser on the repair rack, Marsh frame open |
| Net boat to Marsh | Loaded at Sedge | Kingfisher Bend | +1 credit | Alder rack empty, Marsh net drying |

Water was high through tide 8 and low on delivery. Both booking slips showed the recipient, arrival, cargo, capacity, payout and filing cost. The route buttons showed the flood chute arriving on tide 8 and Reed ferries on tide 9. The Marsh button showed only its name until selected. Showing the same arrival field on that button is the clearest remaining comparison gap. None of these timings establishes a best route under different stock or proves what an uncoached player will notice.

On baseline `08c7489`, six of six hull probes were on the bank while loaded at Sedge, and both inbound trips crossed visible Rainward geometry. Sedge now has an east-side boarding walk for the two outer-ferry bookings. Their private canoe skirts the drying shoals, turns in the open pocket north of Kingfisher and backs down the west berth. The Alder boat comes alongside the south edge of the actual receiving deck. The relevant 3D route preview uses the same path as the animated carrier. The two original art sources are `world/jungle-mesh.js` and `world/coast-camera.js`.

Run `npm run build:unified`, `node tests/relay-choice.mjs`, `node tests/bend-berth.mjs --check-only` and `node --test world/jungle.test.mjs world/winter.test.mjs`. In the final paired run, all six hull probes cleared the above-water Rainward geometry and coastal terrain on every sampled moving frame (69 inbound and 67 outbound at 390 px for Alder, 136 and 135 at desktop for Marsh). Actual touch and mouse input selected the moving craft on both legs. Each browser issued exactly two order posts, commission and dispatch. Both private boats disappeared on delivery. The second captain saw public stock and kept their own wallet. Strategic zoom, reduced motion, cold page reopen and the original bend controls passed again. All 39 regional tests passed.

The 390 px captures in `outputs/relay-choice/before/sedge-loaded-390.png` and `outputs/relay-choice/after/sedge-loaded-390.png` show the same tide-7 cargo and landing. The corrected portrait camera includes both the offshore hull and the shed. Coverage uses Chrome emulation and sampled frames on these two Sedge sailings; physical touch devices and other origin/route combinations remain unverified here.

### Comparing Rainward destinations before dispatch

From Tide 6, two independent merchants compared the existing outer ferries in one disposable packaged Worker. The earlier captain worked at Crownleaf Loomhouse with a desktop keyboard. The later captain worked at Sedge House with 390 × 844 Chrome touch emulation. Each commissioned one hand-laid coil. Both desks and both views offered Alder and Marsh side by side before either route was selected. The buttons measured 110 × 72 CSS pixels on desktop and 98 × 72 on the phone layout. A separate flood chute offered T8 while both outer ferries estimated T9.

Both captains opened the other destination’s booking slip on the 2D chart, backed out, returned to 3D and confirmed their chosen route. Each browser sent exactly one commission and one dispatch through delivery. Comparing and backing out sent zero orders. Each sealed dispatch left the other captain’s regional response unchanged. Both cargoes passed Kingfisher Bend on T8. On T9 the Alder captain earned two credits and added one hawser to the public repair rack. The Marsh captain earned one credit and put a net on the drying frame. Its later use with salt is a separate event. A subsequent two-coil commission correctly showed “Single coil only” for Marsh, withheld the ETA and payment, and disabled dispatch for that destination.

Reproduce with `npm run build:unified`, then `node tests/relay-offers.mjs`. Run `node --test world/jungle.test.mjs world/fishery.test.mjs world/catalog/catalog.test.mjs` for the regional and catalog regressions (54 passed). The phone capture is `outputs/relay-offers/sedge-before-dispatch-390.png`. This used local synthetic accounts, keyboard and emulated touch with reduced motion. Human comprehension and physical phones remain untested. The next useful client check is a return visit after Marsh has already used the net. Compare the captain’s delivery receipt with the public tide it was fished and the captain’s own earned stamp.

### Marsh Net Loft after the first salted catch

On the previous client (`613fbd9`), returning at tide 11 showed both suppliers the same “Open berth / Apply · 1” controls. The net carrier’s tide-8 sale appeared beside a tip about pitch kegs. The tide of the earned stamp and the work that earned it were inside the berth terms. The revised pier shows the current captain’s dated stamp beside the application, keeps the paid sale separately dated, and reserves the pitch message for an actual pitch return. The stamp expires under the existing rules. Its presence does not allocate a berth.

Run `npm run build:unified`, then `node tests/marsh-stamp-return.mjs`. The rehearsal founds three synthetic charters and files ordinary orders through the packaged Worker. Only the disposable due time is advanced by the fixture. The carrier’s Marsh net paid one credit on tide 8, the Rose Steps barge sold salt for five on tide 9, and the first salted catch earned a nets stamp and a salt stamp on tide 10. Both wallets held their delivery amounts after fishing. A third captain saw the same public catch and neither receipt. After the Worker closed and reopened its private test database at tide 11, all three reopened at the normal game entry in fresh Chrome contexts and again on reload. The 2D and 3D pier text agreed, and opening the terms showed the suppliers their tide-18 expiry. Return inspection sent zero POSTs. No cold opening replayed the private canoe or restrung the spent net. The test uses keyboard and 390 px reduced-motion touch emulation. Human comprehension and physical phones remain unverified.

Matched mobile views: `outputs/marsh-return/before-carrier-390.png` and `outputs/marsh-return/after-carrier-390.png`. The rule regression command is `node --test world/fishery.test.mjs world/jungle.test.mjs` (41 passed).

### Two pitch crews through the same Blue Gate breakup

Run `npm run build:unified` and `node tests/blue-gate-supplies.mjs`. Two merchant charters start at T4 in one disposable canonical world with the normal NPCs. The test advances the ordinary fixture cutoff and uses two Chrome contexts to inspect Blue Gate, return to the yard, review and confirm. At T7 the loft had only one free berth and Amber Strand had no kegs. By the next breakup both yards naturally held two kegs and two loft berths were free. No stock or capacity was injected.

| Booking at T16 | Loading terms | Journey observed | Paid at Marsh |
| --- | --- | --- | --- |
| Ice runners from Cairnwick | 1 store | Loaded T17. Held at the yard T18–22. Crossed on firm ice T23. | 2 credits, T24 |
| Lee cutter from Amber Strand | No stores | Loaded T17. Warden Steps T18, Bell Skerry T19. | 1 credit, T20 |

The cutter supplied the first keg four tides earlier. Waiting for firm ice earned an extra credit. One tide earlier, T15 quotes favored the sled for speed as well (T18 against cutter T19). Both captains had six stores immediately before and after the whole loading tide, so the one-store booking cost did not produce a net turn-end balance difference in this run. Each issued exactly one order. Inspecting each route and opening its slip issued zero orders. The other captain's private regional view stayed unchanged on filing.

The previous yard and slips said the keg dresses two nets. The public loft already had four nets. The two paid arrivals increased its stock from zero to one keg on T20 and two on T24. The T25 pier inspection still showed four nets and zero extra catches. Both booking surfaces now distinguish stocking a keg from subsequent work and show the actual number of nets on hand. The new fixture checks the broken crossing on both boards and the held sled on the reduced-motion 390 px board. The other captain used a desktop keyboard. Human preference and physical-phone usability remain unmeasured. The winter, fishery and catalog suites passed 49 tests (`node --test world/winter.test.mjs world/fishery.test.mjs world/catalog/catalog.test.mjs`). Matched yard captures are `outputs/blue-gate-supplies/before-390.png` and `outputs/blue-gate-supplies/after-390.png`.

## Overview, title flags and Blue Gate together

Compared desktop Chrome at 1120 × 760 with a 390 × 844 reduced-motion touch context on the same client. The deck, chart and renderer read combined static synthetic projections. All asset reads were fulfilled in memory. No app mutation callback, network write, browser error or game service was involved.

- Blue Gate and White Reach had 59 px of edge clearance on desktop and 14 px on the phone viewport. Keyboard activation and touch selected Blue Gate. The chart retained that site across the switch. Fox Fell likewise remained selected in 3D and on the chart when its supplied status changed.
- Fox Fell's cut and supplied pennants used different geometry (174 and 132 position entries). The chart used three distinct paths for own cut, own supplied and foreign holdings. The foreign title gave no supply assessment.
- Blue Gate distinguished firm ice, last ice with a delayed next sled, and broken ice. In the last-ice view the sled showed T24 and the cutter T20. The reduced-motion close view added zero frames over a 420 ms idle sample in both contexts.
- At 390 px the chart switch covered 8.44 × 29.58 px of Outfit. The anchored inspector now leaves room for the switch when their horizontal spans intersect. The final rectangles had zero overlap on both layouts. Hit testing four pixels inside the formerly conflicting edges returned each intended control. No booking was made.
- The existing read-only `node tests/overview-clearance.mjs` regression also passed both widths, including all seven overview targets and keyboard focus restoration. See `outputs/atlas-title-ice/before.png` and `outputs/atlas-title-ice/checkpoint.png`. This pass covers Chrome emulation and client projection changes. Physical phone handling and live synchronization were outside the rehearsal.

A separate follow-up worth testing is spatial orientation on the return from a remote crossing to the regional overview. The fixtures established which entity stays selected, but did not measure whether someone can find that crossing again from the terrain alone.

## Finding Blue Gate again from the overview

At 1b83210 the crossing shortcut sat directly over the middle of the curved ice road when returning from Blue Gate. Testing the six projected plate centres against the actual topmost DOM element gave 1/6 unobstructed on desktop (1120 × 760) and 5/6 on portrait Chrome touch emulation (390 × 844). For a selected Blue Gate the overview now includes those six mesh positions when it places its existing shortcuts. The winding approach, runner tracks and snowbound shore stay in their authored positions.

The same read-only projections and cameras gave 6/6 after the change on each viewport, including firm ice, last ice and broken ice. The closed/open upper lamp continued to agree with the booking forecast. The direct trip from close to overview, 2D and back to the close crossing preserved the selection using keyboard and touch. Both overview samples reported 51 draw calls, 113,457 triangles and zero additional frames over a 400 ms reduced-motion idle check. All asset reads were local, with zero gameplay requests. The photographs in `outputs/blue-gate-landscape/` and `final/` are captured at matched cameras. This establishes clearance, not unaided recognition.

One separate desktop sequence remains open: after switching among all three static ice projections and then through the paper chart, Enter activated the selected shortcut but the overview sometimes stayed open. Touch returned to the crossing and the single-projection keyboard round trip passed. A physical phone and a live changing game were outside this review.

## Blue Gate activation after a chart round trip

At c876e05 desktop Enter generated one native click on the correct crossing. The camera requested a close span of 7.4 but stayed at 82.05. A single canvas IntersectionObserver callback contained the ratios [0, 1]: the renderer kept the first, marked itself offscreen, and had no frame pending. On touch the same two entries sometimes arrived separately and the camera resumed. The renderer now consumes its newest visibility entry. A related touch trace showed the moving 2D/3D toggle activating on pointer-up and the later native focus landing on Zoom In. Letting that toggle use the existing native-click path keeps focus on the switch until the captain chooses a landmark.

Run `node tests/blue-gate-activation.mjs` for the isolated three-projection test. It reads the local client assets, mounts the real deck, and tests both natural observer delivery and two real browser records delivered in one callback. The former observer failed the batched case. Two consecutive corrected runs each completed four keyboard returns, two desktop mouse returns with animation and two reduced-motion 390 px touch returns. Each crossing activation fired once, hid the overview and focused the Blue Gate inspector. The selected chart entry remained gate and the view switch retained focus across the chart return. Zero gameplay writes, external requests or browser errors. Touch evidence is Chrome emulation.

## Strategic chart during a real graphics interruption

On 70bce39, losing WebGL while reading Blue Gate on the paper chart hid that chart and moved keyboard focus to the ledger status. Reopening the chart recovered the selection. The fallback now keeps an already-open chart visible and restores focus to the corresponding landmark if its chart button was rebuilt. A loss during 3D inspection still announces the interruption and offers the chart and ledger.

The read-only `node tests/blue-gate-activation.mjs` fixture uses Chrome's WEBGL_lose_context extension on the actual canvas. Desktop keyboard kept focus on the Blue Gate beacon, 390 px emulated touch kept focus in the chart index, and desktop mouse opened the fallback from interrupted 3D. All three selected Cairnwick Station while graphics were unavailable. Restoration preserved chart focus until the deliberate 3D return. Each client then drew a frame, focused the canvas and retained Cairnwick. Each 350 ms idle sample during loss and while waiting on the restored chart recorded zero scheduled animation frames and zero draws. Both reduced-motion clients also idled after returning to 3D. The previous client failed the chart-visibility assertion. No gameplay writes or external requests. GPU driver resets, a physical phone and live sessions remain untested.

### Finding the Rowan salt bench

At tide 15 the roofed loft at Amber and the public weighhouse at Rowan can both be in view. Galehaven is still the buyer. Rowan displays the first stored lot after the roof is built. On an empty bench the old composition identified a weighing service, but gave no clue to the commodity. The fixed salt-crystal trade sign is painted on the canopy. The separate modeled sacks continue to report actual stock.

The read-only Chrome comparison used the public empty and stocked display values from the tide-15 Rowan yard cases above, the real deck and local assets, with game bootstrap omitted, requests fulfilled in process and mutation callbacks rejected. At 1120 × 760 and 390 × 844 with reduced motion, the empty scene gained the salt mark and the stocked bench retained its sacks. Clicking the painted canopy on desktop and tapping it at 390 px both opened Rowan Roads and its one-load description. Opening the chart selected tile 56 and returning to 3D kept Rowan selected. Both idle comparisons submitted zero frames over 500 ms. No mutation callback, non-asset request or page error occurred. The mark adds eight triangles to the existing completed weighhouse mesh. It needs no extra draw batch, texture or animation.

Local captures: `outputs/rowan-salt-mark/{before,after,stocked}-{1120,390}.png`. This covers rendering and selection in emulation. First-time recognition by an unaided player on a physical phone remains unmeasured.

### Picking the Rowan canopy

In the stocked T15 read-only scene, three clicks on the desktop canopy and three emulated phone taps hit actual weighhouse triangles. All six originally selected the bare Rowan Roads chart entry. With the picker using the existing porch face range, all six selected **Rowan weighhouse** (chart key `Cart road`). Adjacent open ground and the lane each retained `tile-56`. Native keyboard selection of the building by name survived a 2D/3D round trip. At the same reduced-motion settings, the loaded T14 barge at Sirocco Slip retained its own hit on both layouts. This last check used a recorded freight pose. Transit animation was not replayed. Both contexts rejected gameplay writes and non-asset requests, with zero observed. The stocked branch of `tests/rowan-yard.mjs` now checks the chart entity after tapping or clicking the mark.

## Inspect Galehaven with the quay in view

Follow the joined Reedbank walk with the T14 Rose Steps barge at Sirocco Slip, then choose Watch Galehaven Smokehouse. The test mounted the read-only client projection from the previous city walk, with the public loft built and its rack empty. Browser requests were limited to local client assets.

At 390 × 844 the card previously covered 26.2% of the viewport and now covers 19.1%. At the same camera, two manually chosen reference rectangles around the quay buildings (118,321 to 188,379) and loft/rack (220,432 to 311,518) went from 38% and 17% clear of the inspector to 100% each. The portrait title stays visible while lower controls scroll. At 844 × 390 the inspector fits to the right of the rack between the tide and chart controls. At 1120 × 760 the matched captures were byte-identical.

All eight enabled inspector buttons received keyboard focus in order with a clear center hit at each size. The touch-emulated city walk reached Amber Dye Gardens, Rowan weighhouse, the cargo at Sirocco Slip and Galehaven again. The chart round trip kept the market selected. There were zero gameplay callbacks, unexpected requests, page errors or extra draws in the final 700 ms idle interval on each layout. Physical handset use remains untested.

Matched local captures are in `outputs/galehaven-inspector/`, named by width. Player directions are in `outputs/city-freight-walk/two-minute-walk.md`.

## Compare Rose Steps and Cairnwick on a small screen

Local read-only T4 opening projections reproduce the two route desks. At Rose Steps compare Red Notch (T10, three tides of dust delay) and Well & barge (T8), then discard the one-store quote. At Cairnwick compare the sled to Marsh (T7, +2 credits), cutter to Marsh (T8, +1) and packet to Fennec (T9, +2). Review the packet and press Escape. The selected commodity remains visible in both yards.

The 740 × 360 landscape chart switch used to intercept the center of Cairnwick's Ice road control. Tab could focus the control, but a tap there would select the chart. The regional inspector now fits beside the switch when there is room. An actual tap opened Blue Gate. Galehaven kept its existing receiving-yard placement at 844 × 390.

At 390 × 844 portrait, 740 × 360 landscape and native 200% Chrome zoom (632 × 377 CSS pixels), all seven salt and nine pitch controls received focus and passed the center-point hit test. Comparing two salt routes produced two click events. Comparing three pitch routes and opening the quote produced four. Both final confirmation buttons passed the hit test, cancellation filed nothing, and each 2D/3D round trip kept the selected yard. The run used isolated reduced-motion Chrome contexts, intercepted local assets and no backend. It observed zero action callbacks, unexpected requests or page errors. Physical phones and settlement were outside this check.

Matched captures: `outputs/regional-market-coverage/before-landscape.png` and `after-landscape.png`.

## Tamarisk construction in three phases

Replay the T5 pack shed and the T6 storm gallery display states recorded by the two-captain well reconnect rehearsal. At T5 the private review shows the gallery elevation and the two-store confirmation. Once filed, the builder used to lose both the plan drawing and the operating shed's reserve reading. The well now keeps the shed and its reserve visible beside the builder's illustrated filed slip. The visitor can still inspect both possible upgrades without seeing which was ordered. At T6 both see the settled gallery and its public effect.

Ten isolated Chrome views covered preview, builder pending, visitor pending, and both settled perspectives at 1120 × 760 and 390 × 844 with reduced motion. At each width the bare board pixels matched across preview, pending and visitor views; the settled image differed and matched between captains. The chart retained Tamarisk Well on all ten round trips. Each idle sample recorded zero additional canvas draws over 550 ms, with no gameplay callbacks or unexpected requests. Desktop Enter opened the build review and focused confirmation. On emulated touch the review opened and its Back control worked, although DOM focus was on the page body. The fixture replayed display projections without running an order, clock or server. Captures are in `outputs/tamarisk-filed/`.
