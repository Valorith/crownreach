# Competing on the same coast

On six 56-tide campaigns, a late merchant could earn a living while the established crown held the largest territory. The largest avoidable disadvantage was in the harbour menu. A notice about a working berth hid a paid voyage even when the captain could book it directly at the producer. Harbour bearings now keeps the freight lead beside the notice. An open application still takes priority. The menu shows the next filing tide or the requirement for a fresh stamp or credit.

## What changed for the player

Across 252 Harbour Guild captain-tides, there were 113 views in which the old menu omitted every positive estimated freight opportunity. There were seven with the revised menu. The old menu showed a berth instead on 110 of the 113. The remaining seven are a reminder that Harbour bearings offers a selection. The regional desks contain the full order book. A positive estimate uses available funds, stock, rack space and the posted terms at filing. Rivals can still take the stock or change the clearing price.

| NPC-only lead-in / tie seed | First merchant | Guild gross credits, old → revised | Crossriver gross credits, old → revised | Crown supplied / owned at end, revised |
|---|---|---:|---:|---:|
| 0 / 143 | Guild | 30 → 41 | 30 → 25 | 6 / 6 |
| 0 / 143 | Crossriver | 24 → 33 | 23 → 18 | 3 / 6 |
| 5 / 911 | Guild | 22 → 27 | 32 → 27 | 7 / 7 |
| 5 / 911 | Crossriver | 20 → 30 | 36 → 39 | 5 / 7 |
| 11 / 3871 | Guild | 35 → 41 | 26 → 24 | 6 / 6 |
| 11 / 3871 | Crossriver | 24 → 30 | 36 → 41 | 4 / 7 |

The Guild follows the map prompts. Its gross receipts rose from **155 to 202**. Crossriver compares the regional desks independently. Its receipts fell from **183 to 174** as it faced new competition. The six earlier merchants earned 207 credits over 49 active tides each, while the six later merchants earned 169 over 35 each. Comparing just the first 30 active tides gives **147 early and 148 late**. Every late merchant made a first delivery in three or four tides. Those numbers include both join orders and all three starting phases.

## Costs of land and freight

In the phase-zero campaign with the Guild first, two flood crests produced ten tide reports showing the crossing closed. Players made three raids against each other and NPCs made eleven against players. NPCs held the working berth for twelve tides. A raid is an attempt, so the ownership figures below count actual changes separately.

| Captain | Gross credits | Drawn into stores | Other credit spent | Final wallet | Final stores | Supplied / owned at end | Cumulative unsupplied parcel-tides |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tamarack Crown | 0 | 0 | 0 | 0 | 1 | 6 / 6 | 27 |
| Harbour Guild | 41 | 19 | 19 | 3 | 12 | 3 / 4 | 9 |
| Crossriver Company | 25 | 17 | 5 | 3 | 12 | 3 / 3 | 3 |

Across the six revised campaigns, the crown reached eight holdings, finished with six or seven, and kept between three and seven supplied. Human charters made eleven raids on other humans and NPCs made 107 on humans. Both merchant policies use spare orders to build a small territorial foothold. They normally switch away from neutral expansion at three parcels. The land totals therefore measure these opening strategies, not a cap on what a merchant can conquer.

Of 95 settled merchant deliveries, **76 were rose salt** (46 ridge, 30 barge), **13 were pitch** (9 sled, 4 cutter), and **6 were raincord** (3 portage, 3 flood chute). Salt dominated these captains’ private earnings decisions. Both desert corridors saw substantial use. The Guild took 45 salt jobs in 46 deliveries, so the order in which the map recommends goods may also matter.

## A held-out ferry decision

At a fourth starting phase (17 NPC tides, seed 2603), Crossriver entered at tide 42. We kept the crown, the Guild, all arrival times and the map fixed. In one branch Crossriver pursued posted returns and made rope when a repair was open. In the other it would provision a spare hawser or support a depleted net loft before taking the best private freight quote.

| Late Crossriver after 35 tides | Posted returns | Reserve service first |
|---|---:|---:|
| First paid delivery | 3 tides | 3 tides |
| Gross credits / drawn / closing wallet | 35 / 19 / 8 | 27 / 16 / 3 |
| Supplied / owned at end | 3 / 3 | 3 / 3 |
| Coast-wide extra catches | 10 | 11 |
| Hawser used for the tide-51 crest | Tide 54 | Tide 49 |
| Ferry reopened | Tide 55 | Tide 52 |
| Tide reports showing the crossing closed | 4 | 1 |

The coast consumed one hawser in each branch. Having it ready before the crest reopened the same crossing three tides sooner. The service-first captain earned eight fewer gross credits. That is a credible public benefit and a real private cost. The result does not establish how often players will willingly choose it. The local ferry now shows the two choices side by side. The next useful test is a human decision at a forecast crest. Can a captain read the difference between the immediate salt return and the likely reopening tide, and does that change which job they take?

## Reproduce on Windows

Run these commands from the repository root with Node 24.

```powershell
npm.cmd run world:play:competition -- --baseline
npm.cmd run world:play:competition
npm.cmd run world:play:competition -- --sensitivity
```

The baseline reads the harbour menu at local commit `e641808`. Both menus run against the same rules. The regular command prints one JSON summary per campaign. Add `--trace` for each captain’s order type or course, proceeds, balances and supply after every tide, or use `--quick` for the first matched pair. `npm.cmd run world:play:browser` exercises the map affordance through two independent Chrome profiles, including a lease holder booking and withdrawing a real rose-salt order by keyboard.

Each long run uses temporary SQLite and one loopback game server. Each of the three captains founds a charter through the normal player API with an independent cookie jar. The crown joins first, one trader seven tides later, the other 21 tides later. Existing NPCs act throughout. Offsets change weather, history and inventories before the crown arrives. Seeds break tied territorial choices on the same geography. Only the clock is accelerated. All candidates use their own chart, submit through normal order validation and settle against other captains at the actual cutoff. After the 16th and 39th sets of filings the server exits and reopens the same database before the deadline. Repeated reads check settlement, a continuous replay matches all 56 tide records of the first campaign, and each charter's receipts reconcile to its wallet. The fixture removes its temporary database on exit.

These are deterministic local policies on one chart. They do not sample human diplomacy, coordinated cartels, phone ergonomics over a full campaign, or hosted clock behavior. The seven residual missed leads and preference for salt warrant observation before changing any price, quota or route.

## Pitch for a working fishery

A funded White Reach keg now earns part of the value created by nets that actually fish. On a worked catch, Marsh Net Loft consumes one tarred net and one salt, then sets aside up to two of the three catch credits. The smokehouse takes the rest. The fund holds four credits. It divides those credits across its advertised berths, rounding down, with at most two extra credits per keg. Loading reserves that fare until delivery. Both yards and both passages take the same public commission. No land or berth title is required. A dry rack offers the original rates. Slow local shore salt can sustain some fishing when desert exports stop.

The old ledger shape keeps the original division of receipts. A booked keg without a share settles at its old fee. To try the new ledger on an existing installation without disturbing a world, launch a disposable `npm.cmd run world:playtest` table.

### Matched 56-tide campaigns

Crossriver takes an affordable pitch job ahead of other positive opportunities, while Harbour Guild continues to follow map leads. Both can work other regions, file for a working berth and claim land. The original crown and NPCs act normally. Each phase swaps which trader enters at age 7 and which at age 21. The first three phases are 0, 5 and 11. Evaluation uses the additional phases 17 and 23. These deterministic policy runs measure opportunities and competition; they do not measure human preferences.

| First 30 active tides, summed across rotations | Pitch-first gross | Salt-led gross | Pitch-first freight margin | Salt-led freight margin |
|---|---:|---:|---:|---:|
| Original ledger, six matched runs | 94 | 165 | 50 | 87 |
| Catch share, same six | 113 | 151 | 69 | 71 |
| Original ledger, four held-out runs | 65 | 108 | 31 | 56 |
| Catch share, same four | 86 | 103 | 52 | 53 |

Freight margin subtracts the actual credits or stores used to load salt, provision a sled, commission braid or pay the portage, including freight still underway at the horizon. One store and one credit count equally for this comparison. It excludes the time spent at sea, territorial orders, and berth fees. The salt-led captain still earns more gross credit in both sets. In the six main runs, pitch accounted for 74 of the specialist's 148 full-campaign receipts, up from 41 of 135. A dedicated carrier still benefits from a second line of work when the loft is full.

Across the ten updated runs, both human merchants together completed 81 desert ridge and 34 barge voyages, 27 cutters, 19 sleds, six jungle portages and one flood chute. No meander delivery occurred with these specialists. The coast received goods, smoked fish and provided the competing working berth. The land-first crown finished with six or seven holdings in every run. In an additional four held-out open-market runs, Crossriver selected from all desks by posted return. Both Arctic passages, both desert routes and two jungle routes still cleared. One late Crossriver earned just ten gross credits in its first 30 tides in that set.

Late captains' first payments remained at three or four tides in the six matched runs and three in all four held-out rotations. Their combined first-30 margin moved from 67 to 71 in the first set and 43 to 55 in the second. Some individual salt entrants earned less. In a separate last-keg test, the previous carrier controlled the destination tile. A new charter won the contested keg by the normal rotating order; the incumbent loaded from the second yard next tide. This tests access against a landlord and ordinary NPC competition. Coordinated identities or human market manipulation remain untested.

Reproduce the six cases with `node world/coast-competition.mjs --pitch-career`. Add `--legacy-pitch` for the previous ledger and `--held-out` for the two other phases. `node world/coast-competition.mjs --held-out` exercises independent posted-return selection. Each campaign restarts its temporary SQLite host twice with filed orders. The first main campaign also matches an uninterrupted replay.
