# Strategy on the Lantern Sea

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

Both examples used separate browser profiles and the visible order book for each captain. Fixed policies give repeatable counterexamples to dominant play. They cannot measure human enjoyment, predict expert win rates or establish balanced adaptive play. In particular, defensive and economic policies won more often at six seats in both cohorts. Testing that incentive with human groups is the next balance question.
