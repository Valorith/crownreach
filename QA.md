# Crownreach release checklist

## Definition of done

A local release candidate must install from its lockfile on Windows and play from the normal server entry. Independent browser profiles must be able to create, join, plan simultaneously, reconnect, resolve contested provinces and finish matches. Every victory route needs a full browser match. The server must enforce orders, accounts, visibility and deadlines. Desktop and touch layouts need visual inspection. The board must support distinct approaches to a contested objective and a played recovery after territorial loss. Check opening policies from rotated seats at two and six players, then verify the strategic choices in independent browser profiles. A sealed seat must survive offline resolution on both Node and the local Sites Worker, including a closed phone, with fog and a readable return report. Production Google verification requires dedicated credentials and the intended origin.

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

## Evidence to inspect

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
