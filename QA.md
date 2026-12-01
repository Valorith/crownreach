# Crownreach release checklist

## Definition of done

A local release candidate must install from its lockfile on Windows and play from the normal server entry. Independent browser profiles must be able to create, join, plan simultaneously, reconnect, resolve contested provinces and finish matches. Every victory route needs a full browser match. The server must enforce orders, accounts, visibility and deadlines. Desktop and touch layouts need visual inspection. Production Google verification requires dedicated credentials and the intended origin.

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

## Latest Windows run

- All 14 engine, server, account and balance tests passed.
- The browser suite completed one practice and six multiplayer matches. It also signed in, signed out and reclaimed a sealed seat from a fresh profile in Google mode using a local test issuer.
- In the six-seat match, two players sent three companies each into the same highland. The chronicle recorded the tie and the defender held. A third captain sealed while the first adjusted a march, and the selected force size survived the readiness update.
- The desktop sample contained 1,079 SVG elements. Twelve selections took 23–33 ms through two animation frames on this PC. The browser recorded 59,642 encoded application asset bytes. Gameplay loaded its assets locally with zero external asset requests. These timings describe a local Chromium sample.
- The compiled Sites Worker was tested in workerd with a temporary D1 database. Five concurrent joins, six occupied seats, simultaneous submissions, duplicate seals, ten simultaneous deadline polls, a cold restart with a sealed plan, and a complete season-12 result were checked. Two independent Chromium clients also played through a shared season and refreshed a sealed seat through the Worker. Identity and Google links in this test were synthetic fixtures.

## Evidence to inspect

- [Chart table](output/playwright/01-chart-table.png)
- [Desktop planning](output/playwright/02-orders.png)
- [Expedition victory](output/playwright/03-expedition.png)
- [Mobile order book](output/playwright/04-mobile.png)
- [Six-house match](output/playwright/05-six-houses.png)
- [Contested highlands and chronicle](output/playwright/06-contested-highlands.png)
