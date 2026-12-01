# Crownreach chart balance

## Expedition notice on new Great Soundings tables

At `acdbd61` a legal expedition could win in the same resolution that first revealed it. A rival could have interrupted the voyage by guessing a supply cut, but had no planning season in which to react to the declaration. New tables spend seven coin to declare. Once the declaring house survives combat with twelve linked provinces and roadsteads in two regions, every captain gets the house name and departure season. One more combat decides the launch. The declaring house has both normal orders to defend or trade. Season 17 is the last declaration. A failed attempt spends its fee.

Captured or disconnected provinces can stop departure. A roadstead with a second supply path or another roadstead in the same region may keep the expedition alive. The notice offers a march from an available friendly company to a scouted holding of the declared house, with preference for a winnable roadstead fight. The usual force selector and forecast still apply. A captain far from the fleet can see the deadline, but may have no reachable interruption. The server publishes neither fleet coordinates nor rival supply counts.

**Comparison.** `node scripts/soundings-opening.mjs --charters 71 196613 524287` compares immediate and declared expeditions on the same D11 chart, rotations, lineups and seat/season random streams. Seed 71 is the fixed reference. The other two seeds were first used after the rule was chosen. Each row below pools ordinary and mixed opposition, 72 matches each per seed and ruleset. Policies respond to public declarations only with a favourable march available from their seat view. Their other priorities are unchanged.

| Sample | Seats | Matches per ruleset | Research-first wins, immediate → notice | Merchant wins, immediate → notice | Grand Expedition wins, immediate → notice | Public declarations / lapsed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fixed | 2 | 144 | 52 → 51 | 6 → 7 | 78 → 72 | 80 / 4 |
| Fixed | 6 | 144 | 66 → 45 | 47 → 67 | 70 → 43 | 70 / 25 |
| Fresh | 2 | 288 | 106 → 100 | 13 → 14 | 151 → 138 | 162 / 21 |
| Fresh | 6 | 288 | 143 → 94 | 69 → 116 | 156 → 89 | 164 / 72 |

In the fresh six-seat runs the new rule also produced 58 Beacon Leagues and 141 councils. Mean duration rose from 15.2 to 16.3 seasons. Fleets issued 161 seat-season responses involving a march against a declared rival. A declaration can lapse through any qualifying supply loss, and another victory can end a table first, so declaration counts and match victories are different measures.

Merchant wins increased mainly at crowded tables, where the extra season sometimes let cargo settle or a council convene. The comparison measures the whole window and response policy together. It does not isolate freight revenue or establish human win rates. Duels still offer fewer immediate targets and merchant won only 14 of 288 fresh duel matches under the new rule. The six-person playtest should check whether captains understand a potentially decisive supply cut and whether a merchant can spare a march without losing its trading plan.

## Great Soundings opening balance at acdbd61

New flagship tables put Briar Quay’s three-company forward post on the D11 highland, one march from the C10 roadstead. Its former post at D13 faced inland. Although all six capitals are two marches from a roadstead, an army marching from Briar via D11 previously had to fight the neutral highland garrison first. Kingsport can approach a roadstead through lowlands. All 120 provinces, terrain, military links, port prices and victory rules are the same. Existing tables resume their stored garrisons.

**Paired experiment.** `node scripts/soundings-opening.mjs 71` runs the fixed comparison. `node scripts/soundings-opening.mjs 31991 104729` reproduces the fresh checks. Each setup plays the same captains, rotations and season-specific policy randomness. The ordinary table uses the existing frontier, charter and merchant policies. Mixed duels pit a patrol captain against each policy. A mixed six-seat table contains two patrol, two charter, one frontier and one merchant. Patrol prioritizes scouted enemy landings and pursues discoveries behind its advance. A raid attempt means a march ordered against enemy-held land by season six.

On the fixed ordinary six-seat table, mean supplied roadsteads at Briar at the end of season four went from 0.07 to 0.72. The Kingsport/Briar win counts went from 19/8 to 12/9. The adjustment was frozen before running the following seeds.

| Fresh seed | Seats | Opposition | Kingsport / Briar wins at D13 | Kingsport / Briar wins at D11 | Research-first wins at D13 → D11 |
| --- | ---: | --- | ---: | ---: | ---: |
| 31991 | 2 | Ordinary | 16 / 9 | 16 / 18 | 38 → 39 |
| 104729 | 2 | Ordinary | 11 / 3 | 11 / 6 | 37 → 38 |
| 31991 | 2 | Patrol duel | 10 / 6 | 10 / 13 | 16 → 16 |
| 104729 | 2 | Patrol duel | 14 / 4 | 14 / 16 | 13 → 14 |
| 31991 | 6 | Ordinary | 17 / 8 | 12 / 11 | 37 → 38 |
| 104729 | 6 | Ordinary | 16 / 8 | 16 / 14 | 30 → 34 |
| 31991 | 6 | Mixed | 19 / 10 | 19 / 10 | 37 → 38 |
| 104729 | 6 | Mixed | 23 / 7 | 19 / 11 | 30 → 31 |

Each row has 72 matches per setup. The fresh six-seat totals moved from 75/33 to 66/46 for Kingsport/Briar. Mixed-table patrols attempted an early raid in 38% and 37% of their baseline appearances, rising to 57% and 58% from the new setup. Across the fresh duels, the spread between the most and least successful harbours narrowed from 52 wins to 20. Some of Briar’s gain came at Galehaven’s expense. The two face each other in duels.

**Research and trade.** Research-first had all three discoveries by season four on the fixed tables. The ordinary frontier and merchant scripts each stop at one, so only the research-first script can win an expedition in those lineups. On the fixed six-seat baseline, all 130 research-first launch orders could already afford nine coin. Median treasuries were 34 coin in ordinary games and 30 in mixed games. A two-coin fee increase would have allowed every one of those launches. The seven-coin fee is retained.

In 288 fresh six-seat matches per setup, research-first moved from 134 to 141 wins across 576 appearances, and merchant moved from 87 to 71 across 432 appearances. All three victory paths still won. The geographic change improves Briar’s access and the measured home-pair result. Research strength and the cost to merchant play remain open questions. In the ordinary six-seat subset the all-harbour spread actually widened from 21 to 27 wins. Rotated scripted games share openings and are not independent samples of human play.

For comparison with the original pilot, replaying its previously published seed 65537 and original policy harness on D11 moved Kingsport/Briar from 22/4 to 15/6 in 72 six-seat matches. That replay was excluded from the fresh evidence.

## The Great Soundings at commit 258f953

A harbour can expand inland through the highlands, occupy its coastal gate, or take a ferry to one of the three relay islands. Capturing Kingshollow Pass shortens an approach between the northern regions. Threats can still arrive by roadstead or relay. Merchant vessels call at actual ports. Military passages land at coastal gates, giving a defender time to reinforce the capital.

| Permanent geography | Measured result |
| --- | --- |
| Playable provinces | 120, distributed over landmasses of 55, 55, 4, 3 and 3 |
| March and supply graph | 224 undirected connections, including 10 sheltered ferry links and six open passages. Longest shortest route is 13 marches. |
| Removing one province | All remaining capitals stay connected. At most one other province can be separated from the main component. |
| Six capital openings | Each is one march from an export estate, two from a beacon, and two from a roadstead. Each starts with a second holding. |
| Freight | Twelve ports on a sheltered circuit. Nine exposed cuts. Two-lot sales of the local export can return a positive estimate on 96 of 132 directed port pairs at opening stock. On 40 pairs, coast and passage each beat the other on projected margin per season at different tides. A full 24-tide cycle gives each port a following wind in each direction. |

**Tuning.** In an earlier setup the research-first policy swept two 36-match six-house batches. It could open the expedition with too little exposed territory. New expeditions need twelve supplied provinces with roadsteads in two different regions. Military crossings end at gates and both sides of each relay island have their own landing. Granting northern houses extra troops failed to improve results consistently and was discarded.

**Reproduce.** At commit `258f953`, run `node scripts/soundings-audit.mjs` to reproduce the historical table below. The audit rotates home assignments and shuffles policy seating, checks actions against the engine and plays to a real result. Frontier pushes for beacons and Shipwrights. Charter researches and claims roadsteads. Merchant consults the freight planner and invests in markets while defending its expansion. The 24-tide freight survey holds opening stock constant. Its estimates exclude future rival orders and settlement slippage.

| Seed | Seats | Frontier wins | Charter wins | Merchant wins | Beacon / expedition / council wins | Mean final season |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| 71 | 2 | 28 | 34 | 10 | 30 / 34 / 8 | 12.7 |
| 71 | 6 | 13 | 36 | 23 | 16 / 35 / 21 | 14.4 |
| 9271 | 2 | 25 | 39 | 8 | 27 / 39 / 6 | 12.5 |
| 9271 | 6 | 12 | 36 | 24 | 13 / 34 / 25 | 15.1 |
| 65537, validation | 2 | 27 | 40 | 5 | 27 / 40 / 5 | 12.4 |
| 65537, validation | 6 | 9 | 42 | 21 | 8 / 41 / 23 | 15.3 |

The six-seat validation batch gave Kingsport 22 wins and Briar Quay four out of 72. The charter opening led all batches, and merchant duels were the weakest result. All three policies and victory routes won at both table sizes. Equal distances to the first objectives do not establish equal outcomes. A human six-seat table should test early pressure on a charter player at Kingsport and the tradeoff between reinforcing Briar Quay and committing its second order to freight.

## Strategy on the Lantern Sea

The original coast allowed two crossings between neighbouring islands, but opposite harbours were six marches apart. In the original duel audit, the Exchange policy won every appearance. A house could finance an expedition before a distant opponent could contest its roadstead. The revised chart adds three routes, each connecting one roadstead to its opposite. A march or a friendly supply line uses these sea lanes under the existing rules. Saved coastal charts keep their original routes.

## What changes at the table

A supplied roadstead can launch an expedition once its owner has completed three discoveries and banked seven coins. A market built there also contributes income while the roadstead stays supplied. On the new chart it also faces an enemy staging point across open water. Holding companies there protects an investment but takes force away from a beacon push. Highlands add one defence and can funnel troops inland. An isolated company may march, while recruits require friendly supply. A captain can threaten a port from the far sea lane, combine that attack with troops arriving from its own island, or sever the line supplying the inland column. The atlas shows both ends of a selected route and names the distant shore in the province panel.

| Public graph metric | Coastal chart | Revised chart |
| --- | ---: | ---: |
| Provinces / routes / sea lanes | 24 / 42 / 12 | 24 / 45 / 15 |
| Longest shortest route | 6 | 4 |
| Opposite harbour distance | 6 | 3 |
| Neighbouring harbour distance | 3 | 3 |
| Neighbouring harbour distance with both local straits closed | 10 | 5 |
| Single routes whose removal disconnects the map | 0 | 0 |
| One- or two-province removals that disconnect it | 0 | 0 |
| Highest share of shortest paths between other provinces | 15.3% | 16.3% |

On the revised chart six roadsteads tie for highest transit. Twelve combinations of three provinces disconnect the graph. Geographic alternatives still require companies and friendly territory to become usable supply lines. A single captured province can isolate a particular house's holdings even when the public graph stays connected.

## Reproduce the simulations

Run from the project directory in PowerShell. The report prints the topology, opening orders, head-to-head results, victory routes, early leaders, independent submission-order checks and paired treasury experiments.

```powershell
npm.cmd run audit:balance -- 24 --legacy
npm.cmd run audit:balance -- 24
npm.cmd run audit:balance -- 24 --offset=100
```

Expansion prioritizes beacons and cartography. Exchange seeks a roadstead and studies discoveries. Bastion builds a home market and responds to nearby threats. Maneuver stages at a roadstead, studies cartography and targets visible rivals. Each policy plans from its own filtered view and uses the same legal orders and engine as a player.

Each two-seat cohort covers six distinct policy pairings. A six-seat table includes all four policies plus a second captain for each policy in that pairing. Each pairing plays 24 seed families and a rotated partner, producing 288 recorded matches per seat count and chart. Each partner reverses captain indexing and rotates the positions. A separate control reverses just the order in which books reach the server. Crowns shared by tied winners count fractionally. Rotated partners are paired observations.

| Policy | Coastal duels, per 144 | Revised duels, per 144 | Revised duels, held-out seeds | Coastal six-seat, per 432 | Revised six-seat, per 432 | Revised six-seat, held-out seeds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Expansion | 52 | 40 | 43 | 36 | 20 | 24 |
| Exchange | 144 | 96 | 96 | 128 | 108 | 118 |
| Bastion | 0 | 44 | 48 | 100 | 130 | 116 |
| Maneuver | 92 | 108 | 101 | 24 | 30 | 30 |

In the revised duel cohort, Exchange beat Expansion and Bastion in all 48 games apiece, while Maneuver beat Exchange in all 48. Bastion beat Maneuver 26–22. Expansion beat Bastion 30–18 and lost to Maneuver 10–38. Duel victories split into 96 expeditions, 136 lantern victories and 56 councils. Six-seat victories split into 160 expeditions, 40 lantern victories and 88 councils. Reversing submission order and rotating the paired positions produced zero mismatches in the tested cohorts.

A unique season-three land leader went on to win 236 of 240 coastal duels and 186 of 240 revised duels. The unique income leader won 92 of 240 revised duels. In revised six-seat games the unique land leader won 16 of 182 and the unique income leader won 84 of 232. Captains losing territory by the end of season three earned 54 crowns across 284 such six-seat appearances. The duel policies did not produce that early-loss case. A separate experiment gave one captain one extra starting coin in 144 paired trials per seat count. It changed 31 duel verdicts and 40 six-seat verdicts, for net gains of four and six crowns respectively for the recipient.

## Two played examples

- **Across open water.** A raider crossed directly from its roadstead and took a rival's expedition port in season three. The defender mustered in its harbour and recaptured the port 7–4 against reinforcements arriving across the sea. A subsequent tied defence preserved the port and the defender won by expedition. [Returning captain's dispatch](output/playwright/09-roadstead-recovery.png)
- **Around the flank.** A column travelled by the neighbouring beacon, a second roadstead and a different open-water passage to reach the rival highlands. The opponent cut its supply. One company from the isolated highlands joined seven arriving directly from the attacker's supplied roadstead. Cartography added one to the supplied column. Together they won 9–8, restoring the inland supply line. Either column on its own would have failed. This match ran to the season-twelve council.

Both examples used separate browser profiles and the visible order book for each captain. Fixed policies give repeatable counterexamples to dominant play. They cannot measure human enjoyment, predict expert win rates or establish balanced adaptive play. In particular, defensive and economic policies won more often at six seats in both cohorts. The following audit tests how that incentive changes with opponent composition, route planning and a faster economic race.

## Six-seat strategy audit

**Keep the current rewards and three sea crossings.** Against commercial tables, the important constraint was finishing or interrupting a victory before season five. Extra starting defence had little effect on the territorial captains. A coin for the first supplied beacon helped some expansion openings, but also financed the expedition captain's defence and consistently erased the tested duel counter.

### Reproduce

```powershell
npm.cmd run audit:strategy -- 24 0
npm.cmd run audit:strategy -- 24 2000
```

The second number selects a disjoint block of seed families. Each block runs 1,512 baseline matches, 792 paired six-seat interventions and 48 duel controls. Each baseline substitutes one focal captain into exactly the same shuffled seats and opposing scripts. At two and four seats opponents are drawn from the same ordered pool used at six. Every match uses the live rules, original starting forces, simultaneous books and normal deadline of twelve seasons. The experimental grant runs only inside this offline harness.

Three opposing fields emphasize pressure (Expansion, Maneuver and Surveyor), commerce (Exchange, Quartermaster and Bastion), or a mix of five distinct opponents. Seven captains were substituted. Alongside the four earlier policies, **Pilot** searches routes up to three marches ahead for separate beacon objectives and replans after each tide. **Quartermaster** protects its capital, seeks a port, then manages research and treasury in priority order. **Surveyor** scores the consequences of individual marches, including exposed defenders, reconnectable holdings, beacons and port access, alongside economic orders. All three read only the captain's filtered view. Pilot assumes the public starting guard for unscouted terrain along a future route. A rotation regression uses the same choices on all six island orientations.

| Focal captain | Two seats, held out | Four seats, held out | Six seats, development | Six seats, held out |
| --- | ---: | ---: | ---: | ---: |
| Expansion | 18 | 4 | 2 | 1 |
| Maneuver | 48.5 | 7 | 1 | 0 |
| Pilot | 12.5 | 2 | 1 | 1 |
| Surveyor | 69 | 52 | 36 | 42.5 |
| Quartermaster | 28.5 | 15 | 10 | 4 |
| Exchange | 45 | 29.5 | 10 | 11.5 |
| Bastion | 14.5 | 6 | 3 | 2 |

Each entry is the focal captain's crown share across 72 matches, 24 in each field. Rows represent substitutions in separate matches. Fractional crowns indicate shared victories.

**Crowding.** With held-out seeds, Expansion saw an average of 0.33 other houses by the end of season three in duels and 1.81 at six seats. Its rate of reaching two supplied beacons fell from 72/72 to 31/72. Maneuver reached two in 47/72 six-seat matches and Pilot in 39/72. More sophisticated routing could secure the second beacon, but frequently ran out of time to hold the third.

**Capital safety.** Expansion lost its harbour by season four in 0/72 held-out six-seat games. Maneuver lost it in 4/72. Exchange lost its harbour in 26/72, so capital pressure mattered to that opening. A paired intervention reserved enough of the focal captain's departing home army to tie the largest visible adjacent unaided attack. It changed only two books apiece for Expansion and Maneuver in the held-out block and changed neither captain's crown total. This control cannot anticipate unseen combined attacks.

**Reward timing.** In the held-out commerce field, all 24 Expansion tables and all 24 Maneuver tables ended by expedition in season five. Maneuver held two beacons at some point in all 24. Against the pressure field, neither focal captain saw a season-five expedition. Across all six-seat fields, the two territorial scripts had one discovery apiece and two income on average after season three. Racing captains could complete three discoveries by then. Six seats can field several such rivals simultaneously.

**Decision quality.** In the held-out six-seat tables, Surveyor qualified for an expedition 47 times with mean renown 13.0 at qualification. Quartermaster qualified 36 times with mean renown 4.9. Since renown breaks simultaneous victory claims, developing scoring territory while preparing a launch can matter as much as reaching the technology threshold. Surveyor still won every one of its crowns by expedition. A second paired intervention redirected available forces at a visibly capturable enemy port after season two unless the captain had a third-beacon march planned. It changed 85 Expansion books and 28 Maneuver books in the held-out block, yielding zero crowns for either policy. A neighbouring port can belong to a different house from the one about to win. Neither experiment models human threat assessment or coordination.

**Rejected reward change.** A first supplied beacon paid one coin at the following planning window. Six-seat Expansion improved from 2 to 4 development crowns and from 1 to 5 held-out crowns. Maneuver gained one and two respectively. In the dedicated Maneuver–Exchange duel, Maneuver fell from 24/24 to 0/24 in each block. In the first development duel, Exchange could now afford both its third discovery and a muster in season three, then finish its expedition in season five. Under the live rules the launch lost its supply and Maneuver won by lanterns in season six. The experiment provides a reason to retain the current payout.

In a separate freight experiment, a six-seat Exchange captain earned six crowns in 24 when it commissioned a deep hold after its first delivery and zero when it commissioned the same hold at the opening. Freight competes for the orders that establish research and territorial position. The paired duels were especially costly for captains who sailed every profitable route. [Commission timing, profits and matchup limits](TRADE.md#commission-timing-experiment)

These fields deliberately stress fast opponents. Each uses a deterministic policy, sampled seat arrangements and seeded choices. Their frequency in human games is unknown. The remaining human playtest question is whether several expedition threats can be read and contested in time at a full table, particularly when a neighbouring rival benefits from someone else's intervention.

## Chart comparison

`node scripts/chart-audit.mjs --held-out` runs 48 paired matches at two seats and 48 at six. Each pair reuses its starting rotation, seat assignment, opposing policies and decision seeds. Merchant pairs a freight order with an affordable house order. Scholar researches and prepares an expedition, Pilot presses territory and Surveyor adapts to the visible frontier. The audit counts changed order books in the first three seasons. Add `--one-voyage --armed` to test a home export followed by Pilot’s territorial policy. Omit `--held-out` for the development block.

| Held-out field | Early books changed | Lantern Sea victories | Needle Straits victories |
| --- | ---: | --- | --- |
| Duel, merchant against three rotating opponents | 161 / 288 | 43 expedition, 5 beacons | 30 expedition, 18 beacons |
| Six houses, two merchants and four land rivals | 532 / 864 | 48 expedition | 39 expedition, 9 beacons |

In the six-house field the two merchants jointly earned one crown on Lantern Sea and four on the Straits. In duels the freight-and-research merchant earned 13 on Lantern Sea and zero on the Straits. The one-export territorial merchant won seven of 48 Straits duels. Selling can fund a contest for the landing. Continuing to ship against an imminent beacon or expedition threat can cost the match.

The early roadstead-to-roadstead triangle variant produced 48 expeditions in its six-seat development field. Direct beacon-to-beacon triangles instead produced 43 beacon wins. The shipped cuts have a roadstead on one side and a beacon on the other. A captain must supply the crossing from one shore, while a neighbour can contest the far landing from its own coast.

`node scripts/chart-audit.mjs --seat-check` gives every captain the same policy and the same decision seed. It rotates the table through all six physical harbours for eight seeds, and divides shared crowns. The initial Straits prototype reused Lantern exports. The six-captain merchant field then ranged from zero to 24 crown shares by harbour. Regularly spaced exports give each captain a sheltered and an exposed buyer; a common fourth-season market day removes the remaining secondary-demand timing skew in this experiment. The final Straits gave each harbour eight shares in both the Pilot and Merchant fields at both seat counts.

Lantern Sea’s unchanged merchant mirror ranged from zero to 16 by harbour in duels and 1.5 to 14 at six seats. The six-seat follow-up below isolates the sources of that difference. These are deterministic policy comparisons. They do not establish human preference or the best possible play.

## Six-captain starting harbours

For six captains who want comparable trade openings, choose **the Needle Straits**. Every captain has one sheltered principal buyer and a second principal buyer across a cut. The Lantern Sea keeps its opposite-roadstead crossings and its uneven regional markets. Four harbours have an adjacent sheltered principal buyer for their home export. The two Saffron harbours, Hearth Quay and Briar Quay, need two coastal legs to their second principal buyer. Other ports still accept Saffron at their prevailing bids.

Run `node scripts/harbour-audit.mjs`. Each row plays eight seeds through six rotations of a full table, splitting shared crowns. Reference seeds start at 87383 with step 977. The held-out block starts at 291217 with step 1879. Each pair shares homes, policies and decision seed unless the named control specifically changes one of them. The candidate puts equal goods in adjacent pairs around the coast and keeps the opposite island as a principal buyer. That gives every home a two-leg coastal route to its other principal buyer.

| Six-seat policy | Published Lantern, held-out crown shares by harbour | Paired exports, same games | Published Straits |
| --- | --- | --- | --- |
| Repeated freight with a quartermaster's land orders | 8 / 3 / 11.5 / 4 / 11.5 / 10 | 10 / 4 / 7.67 / 9 / 7.67 / 9.67 | 8 each |
| One delivery, then a territorial Pilot | 6 / 18 / 10 / 8 / 2 / 4 | 8.5 / 9.5 / 7 / 7.5 / 6.5 / 9 | 8 each |
| Territorial Pilots throughout | 8 each | 8 each | 8 each |
| Two merchants, two Pilots, a Surveyor and a Scholar | 8 each | 8 each | 8 each |

Harbour order is Hearth Quay, Sunport, Galehaven, Kingsport, Evensong and Briar Quay. Rounded shares may sum slightly above 48. In the repeated-freight mirror, reversing captain indices preserved the winning harbour set in all 48 held-out pairs. Shifting the opening weather by three phases changed the winning harbours in 28 pairs but left the aggregate shares unchanged across the six phases. Rotating the same export pattern one island while holding weather and physical routes fixed changed 42 verdicts. Cycling the goods' identities in place changed six. The latter control also changes the timing of secondary demand and which tied cargo the merchant policy considers first. It cannot distinguish those two effects.

Equal buyer distance improved the one-delivery policy on both blocks. For repeated freight, the reference crown spread fell from 12.5 to 9 shares and the held-out spread from 8.5 to 6. Sunport nevertheless earned only 4 shares against Hearth Quay's 10 on the held-out candidate. Converting four existing short coastal alternatives to two-leg trips would sacrifice a chart choice while leaving a material difference. The candidate remains an offline experiment. The chart picker now explains that choice before a captain commits to a table.

The mixed held-out Lantern field awarded 24 crowns each to Surveyor and Scholar under both setups. On Straits it awarded 12 to Merchant, 6 to Pilot, 12 to Surveyor and 18 to Scholar. Those fields produced 162 two-house clashes on each Lantern setup and 408 on Straits. The armed Lantern field produced 1,812 such clashes on the published chart and 1,236 on the candidate. These counts exclude attacks on neutral garrisons. Equal physical harbour shares do not establish equal strategy strength or human win rates. Even the Saffron homes earned 8 and 10 shares in the repeated-freight holdout. A longer second route alone is a poor predictor of the winner. The next human six-seat test should record the first buyer and the decision to sail, wait or contest a landing at each Saffron home, then rotate captains through an Indigo or Cedar start.

## Regional weather pressure

Run `node scripts/weather-audit.mjs` for six rotating six-captain trading tables. At each docked decision, the same captain also considers the same purse, specialty and posted stocks with the front shifted three islands. Offshore squalls stay on the same crossings. The shifted choice is a counterfactual. Only the original choice advances the table.

Of 201 paired decisions, nine changed buyer and six of those also changed course type. None changed commodity or switched from booking to waiting. The six played tables logged seven two-leg wind runs. The warehouses released 144 lots in aggregate; 24 lots of all stock flows exceeded local storage. In the opening at Hearth Quay, the same saffron went to Galehaven by coast in one forecast and Kingsport by passage in the other.

A separate engine scenario isolates the rain effect on adjacent buyers. One indigo lot costs four at Sunport. In dry weather both Galehaven and Hearth Quay clear at five. With the rainbank at Galehaven, warehouse arrivals lower its next bid to four. Hearth Quay still clears at five. Both alternatives were played to settlement.

A four-lot warehouse release was also run in memory using the same six tables. It produced nine changed buyers in 200 decisions, zero changed commodities and seven wind runs. Total storage overflow rose from 24 to 34 and warehouse releases doubled from 144 to 288. We kept the two-lot release. To reproduce the discarded variant, change only the rainy warehouse multiplier in `marketCycle` to four in a disposable copy and rerun the audit.

The fronts changed marginal destinations while established export loops often stayed attractive. Extra receipts from warehouse goods could depress secondary bids in quiet ports. A match won early can end before all harbours see both wind directions. We have yet to measure how often human captains switch cargo or how much the timing of their first window matters. The 24-seed six-seat Exchange comparison still yielded six crowns without freight, five with an uncommissioned merchant, zero with an immediate deep hold and six with a hold bought after the first sale. Those scripted counts do not estimate human win rates.
