# Crownreach

Crownreach’s local game is a persistent four-region world. Found a crown or a merchant charter, keep your holdings supplied, and move cargo between the coast, desert, Arctic and jungle. Switch between the isometric world and its strategic chart with the same captain and orders.

[Play Crownreach on ChatGPT Sites](https://crownreach.rgagnier06.chatgpt.site). Play solo as a guest or sign in with Google to host, join or rejoin human tables. [Hosted setup and access](SITES.md).

## Local Windows playtest

Double-click **Play Crownreach.cmd** to open the map. Choose a charter and give it a name. For a second player on this PC, type **2** in the launcher window and press Enter. Each captain gets a private browser window in the same world. Tides last 45 seconds. Press **Enter** on a blank line in the launcher or close all playtest windows to finish. The next launch starts a fresh coast.

The Windows x64 kit runs with Node 24 and an installed Chrome or Edge. Extract the entire ZIP before opening the launcher. The kit includes the game and its libraries and runs offline. The [strategic passages edition](outputs/windows-playtest/editions/d085ef00ff62/Crownreach-Windows-x64.zip) includes the moving-unit touch fix, Tamarisk shed improvements and public route marks. For a first voyage, found a merchant, open **Regions → Ochre March**, and compare Ridge road with Well & barge at Rose Steps. Confirm one salt load and follow it to Galehaven for your receipt.

To build a new Worker edition from this prepared checkout, run `npm.cmd run playtest:windows`. It plays the extracted archive before keeping it at `outputs/windows-playtest/editions/<worker-hash>/`; an existing edition there is protected from replacement. The original kit from `54a2b47` is still at `outputs/windows-playtest/Crownreach-Windows-x64.zip`.

## Play the unified local world

With Node 24 and the pinned dependencies installed, run `npm.cmd start -- --fixture-accounts` and open `http://127.0.0.1:4190/`. Pick a local test account. Use a separate browser profile for the other captain. The map opens in 3D. **2D chart** shows the same holdings, charter and tide. Select a harbour on the paper chart or use its keyboard-accessible index. **3D world** returns to the same selection. Both views use the same order slip. The logbook remains available for screen readers and graphics-free play.

For a disposable rehearsal, append `--temporary` to the launch command and open the printed loopback address. Ctrl+C stops the Worker. On graceful shutdown it removes the temporary world. If Windows terminates the batch early, the printed temporary folder can be removed after the server stops.

The local Worker uses its existing isolated D1 world and server-verified account sessions. The explicit fixture flag enables two synthetic accounts on loopback. Plain `npm.cmd start` keeps that fixture disabled. Stop with Ctrl+C and restart with the same command to resume. Local legacy match tables still open with `npm.cmd run start:tables`. Their room/seat database and browser-only solo saves stay in their original formats. Neither is imported into the shared world. Public v7 still runs the separate tables and practice release.

On the 3D map, wheel over a place to zoom toward it. Drag to pan, or use one finger to pan and two to pinch around their midpoint. With the map focused, use arrow keys to select, Shift and arrows to pan, and + or − to zoom.

For the local item editor and published world editions, see [the Harbour Register](world/catalog/README.md).

## Four-region solo practice

On the [Crownreach Site](https://crownreach.rgagnier06.chatgpt.site/soundings/), choose a crown or merchant charter and play the coast, desert, Arctic and jungle from one chart. Practice saves to this browser profile. A tide takes one minute, and the chart settles missed tides on return. The public homepage also offers Google multiplayer tables. To play solo from this checkout, run `npm.cmd run start:tables` and choose **Four-region solo practice**. For a two-person local shared world, use the [ten-minute playtest](world/LOCAL-PLAYTEST.md).

## Persistent world pilot

The local persistent coast opens in a Three.js diorama. Drag to pan and use the wheel, pinch or telescope to change scale. Select a tile, vessel or ferry for its orders. A merchant can open the cutter or a posted receiving quay, compare sailings, and file a real relief order. The telescope fits the archipelago and folds the selected order slip into a small clickable marker. The book icon opens the complete engraved chart and manifest. On a fresh checkout run `npm.cmd ci` once to install the pinned renderer.

For a two-person local playtest, run `npm.cmd run world:playtest` and open the printed loopback address in two separate browser profiles. Each launch has its own in-memory table and 45-second tides. [Start, stop, reset and facilitator prompts](world/LOCAL-PLAYTEST.md).

For the complete four-region world, run `npm.cmd run world:play` with Node 24 and open `http://127.0.0.1:4188`. **Harbour bearings** shows a landing you can afford and freight you can file. Follow the desert salt or northern pitch through the coastal fishery to earn a four-tide working berth at Marsh Net Loft. **Regions** opens the full index, including the Rainward looms. The previous `world:jungle` command opens the same world and saved charters. To rehearse sign-in, an offline sailing and a cold database restore in disposable local storage, run `npm.cmd run world:preview:rehearse -- --capture`. [Private preview runbook](world/preview/README.md).

To sail the persistent coast, desert and Arctic together, run `npm.cmd run world:arctic` and open `http://127.0.0.1:4188`. Choose **White Reach** on the chart. A private sled can bring rimepine pitch across firm ice. An unfunded captain can instead crew the sheltered mail cutter. Both serve the coast’s fishing fleet. The command opens the north on the existing local relief-world save after its outstanding tides settle.

To open the connected desert on the same local coast, run `npm.cmd run world:regions` and visit `http://127.0.0.1:4188`. Select **Ochre March** to supply the Galehaven smokehouse from two inland salt pans. You can play an existing charter. After a sale, a trader can hire a local factor to look for surplus salt at the other pan if a bid goes unfilled. The operator command opens inland trade after the old coast catches up; existing holdings and filed orders carry forward.

For the earlier coastal rules on a fresh coast, run `npm.cmd run world:relief` with Node 24 and open `http://127.0.0.1:4188`. Choose **Founding crown** to settle and defend land, or **Free merchant** to carry relief cargo from a shared quay. The tide note plots a legal order on the chart, quotes its cost and lets you file it. You can fold the note and use the full order book at any time. A landless charter can open its own bonded warehouse through deliveries. On new coasts, a bonded charter can then retain harbour pilots to guide any kingdom’s packet across a named post-storm swell. Open **Storehouses** to charter a protected crown granary or put your crew on a contested holding that can feed neighbouring crops. The relief and regional commands share the local Narrows save. Reopening a smaller preset leaves already-opened regions in that save.

The Shared Soundings is a separate local prototype for returning kingdoms, standing policies, NPC realms and regional surges. Run `npm.cmd run world:local` with Node 24 and open `http://127.0.0.1:4186`. When the capital berths fill, new kingdoms can share a working quay and establish their own holdings. Return after an absence to see changes and two map actions. The separate Pearl Narrows scenario starts two hostile charter companies near the harbour. Run `npm.cmd run world:coast` and open `http://127.0.0.1:4187`. [Pilot rules, evidence and release gates](world/README.md).

In a newly opened four-region world, select **Fennec Pans → Outfit brine lift** in the Ochre March, or visit either pitch yard in the White Reach. Choose **Fennec Pans** and confirm the packet to deliver one keg for two credits. The public lift raises an extra salt lot when a rack is free on a clear tide between harvests. Shipping to Marsh instead supplies its fishing nets. To keep an older world alongside the new one, set `$env:CROWNREACH_WORLD_DIR = Join-Path $PWD '.crownreach/fennec-play'` in PowerShell before running `npm.cmd run world:play -- --tide-seconds=30`.

### Rillwater Reach local frontier

Run `npm.cmd run world:frontier` with Node 24, then open `http://127.0.0.1:4191`. In **Take a charter**, the merchant option starts at Merehaven. **Find a foothold** compares the low river road and sheltered high road to Rillwater Mill. **Rillwater Reach** on the strategic map returns you to the shared mooring. You can still found a crown or sail from another free port.

Follow the timber causeway for the shorter, exposed route or the stone-edged ridge for shelter. When the mill contributes to your stores, its wheel turns and a sack appears on the receiving bench.

New Rillwater worlds let a captain with a supplied holding at Willow Causeway or Bracken Stair commission the **Millpool ferry**. Choose it under **Find a foothold**. One tide and three stores rig a public cable. In calm water either bank can use the crossing for an ordinary paid landing or to supply its own holdings. A Reed Country surge moors the punt and drops the striped barriers across both ramps. Inspect either landing to see which bank loses supply. **Survey** shows an affordable high-road landing and its total crew and fee when one is available. It takes a separate **Land** or **Challenge** to file the order. The ferry crew earns no toll. To start a separate frontier while preserving an earlier one, in PowerShell set `$env:CROWNREACH_WORLD_DIR = Join-Path $PWD '.crownreach/millpool-play'` before running the frontier command.

On a fresh four-region coast, select an owned **parish granary** near a relief depot. **Survey packet mill** shows its sail frame and the receiving rack. **Confirm mill refit** spends three stores and the tide order. The same crew then mills its grain for public freight instead of covering flooded harvests. Keep the granary when protecting a neighbour's crop is worth more than opening a packet route.

Select a western holding to trace its supply cord. At the upstream stake you can post your watch. If the cord breaks, select the isolated holding to survey an affordable crossing. The logbook map offers the same inspection and actions.

For a disposable long-campaign rehearsal, run `npm.cmd run world:frontier:campaign` for the strategy comparison or `npm.cmd run world:frontier:check -- --campaign --patrol` to replay a blockade, bank watch and freight return with two browser captains. The browser rehearsal runs headless and saves its gameplay capture in `outputs/rillwater-campaign/`.

This opt-in coast has 153 land hexes. It keeps its own `.crownreach/world-lab/merehaven-frontier-v1.sqlite` and charter cookie. Run `npm.cmd run world:frontier -- --tide-seconds=30` when creating a new world for a short local playtest. Restart with the same command to resume. Ctrl+C stops the server.

## Run legacy match tables on Windows

Install Node.js 22.12 or newer. In PowerShell, from the project directory, run:

```powershell
npm.cmd ci
npm.cmd run start:tables
```

For a play-only installation, `npm.cmd ci --omit=dev` installs just the account library and its runtime dependencies. Use the full install above to run the development suites.

Open **http://127.0.0.1:4173**. The default server binds to loopback in **Local playtest** mode. Under **Solo voyage**, choose **Computer captains** (one to five), optionally open **Choose strategies**, then select **Play solo · Great Soundings**. The default is one Trade rival and one Expansion rival. **Quick practice · Lantern Sea** uses the same selected rivals on the smaller chart. To play a shared match on the same computer, select **Host a table**, open the address in another browser profile or private window, enter the five-character code, and select **Join**. The host can choose **Computer strategy**, select **Add computer**, or **Remove** a computer before selecting **Set sail**. Leave berths free for invited humans. A mixed table uses the normal planning deadline. A lone human with computers plays at their own pace. Multiple tabs of the same profile share a seat.

In Google mode, multiple devices can use the same configured Crownreach address. An authenticated captain can rejoin by entering the table code from a new device. Local playtest seats use a random browser-held ticket. Returning to the same origin and browser profile restores that seat. Google tables and playtest tables have separate storage directories.

## Computer captains

Expansion sends companies toward beacons and can march from two fronts in one season. Trade books affordable freight and can build estate markets. Discovery funds Banking, Cartography and Shipwrights early. Any style can contest a public expedition when a favourable scouted march is available. Every computer has the same treasury, two-order allowance, fog and combat rules as a human. Its orders are sealed by the local rules engine and saved with the table. Returning humans keep their seats.

[Configure a solo crew](output/playwright/computer-solo-setup.png) · [Host a mixed table](output/playwright/computer-mixed-lobby.png)

## Choose a chart

**Host a table** defaults to the Great Soundings. The chart selector offers two quick alternatives. Under **Solo voyage**, choose the named practice chart. In a hosted lobby, the host can switch charts until **Set sail**. Everyone sees the same atlas preview. A rejoining captain returns to the chart stored with the room.

| Chart | Military approach | Merchant opening |
| --- | --- | --- |
| **The Great Soundings** | 120 land hexes on two continents and three relay islands. Inland passes and six diagonal crossings offer multiple fronts. | Twelve separate markets, a coastal circuit and nine exposed freight cuts. A supplied export estate pays two coin per market. |
| The Lantern Sea | Three passages link opposite roadsteads. | The opposite island imports the home export and can be reached in one offshore leg. |
| The Needle Straits | Six cuts connect each roadstead to a beacon two islands clockwise. The cuts carry forces and supply in either direction. | One buyer is a sheltered leg counterclockwise and another is one offshore cut two islands clockwise. An opposite harbour needs a relay. |

For a quick six-captain table, **the Needle Straits** offers even access to export buyers. On the Lantern Sea, Indigo and Cedar have an adjacent sheltered buyer. Saffron's second buyer is two coastal legs away. Captains who prefer asymmetrical merchant openings can choose the Lantern Sea.

The two 24-hex charts share islands and a 12-season limit. The Great Soundings gives each house a harbour and a forward post, six extra seasons and larger territorial objectives. Older saved tables retain their original routes and markets.

## Playing

- **Plan together.** Choose up to two orders. Each province can issue one local order. Select a harbour, choose **March**, pick a highlighted neighbour, set the size of your force, and seal the order book. An unsealed book passes at the 100-second deadline.
- **Read the tiles.** Great Soundings provinces each have a column and row, such as D4. On the quick charts each island has four raised hexes. Each hex is one named province with a permanent address, such as **S3**, the Stormglass beacon. Shared edges permit land marches. Drawn sea lanes connect islands. Reefs and sounding lines are scenery. Solid gold links connect supplied holdings. Selecting a province highlights its routes. On the Lantern Sea, three open-water lanes connect opposite roadsteads in a single march. Selecting a roadstead names the far shore. A plotted march has a gold dashed line. Banners identify houses, numbers are companies, and crossed blades mark the last tide’s battles. Only nearby garrisons and relevant battle reports reach your browser.
- **Build or fight.** Muster recruits, build a market, or invest in banking, shipwrights and cartography. All departures happen before arrivals. Friendly arrivals combine, highlands add defence, and equal top strengths preserve the prior owner with one guard. Battle outcomes are deterministic. Open **Chronicle** for strengths, participants and a replay of the last tide.
- **Choose a crown.** Three supplied beacons win, or complete all discoveries and pay seven coin for an expedition. On the Great Soundings the beacons must span two regions. An expedition must maintain twelve supplied provinces and roadsteads in at least two regions through combat. On new flagship tables a paid declaration becomes public after combat. Keep the network through combat next season for automatic departure. Rivals have that season to cut supply. Season 17 is the last declaration. Older games keep their original timing. On quick charts one supplied roadstead suffices. Highest renown decides the council after season 18 on the flagship or 12 on a quick chart. See **Field guide** for costs, income and tiebreaks.
- **Navigate by keyboard.** Tab to the map, use arrow keys to move between province markers, and Enter or Space to select. The province panel also provides destination buttons. Escape closes the handbook. Mobile matches begin zoomed to the home harbour. Use minus for the full sea. On the Great Soundings, use the region selector to centre a harbour or drag the magnified board to pan.

Older saved tables retain the original coastal chart. See [strategy, route comparisons and measured opening results](BALANCE.md).

On the quick charts the six island graphs have matching adjacencies, home forces and neutral garrisons. The server rotates the chart and shuffles house assignments. In a five-house game the three houses flanked by occupied islands start with one extra coin.

## Merchant voyages

Open **Market** on a new table or practice voyage. Choose among twelve havens on the Great Soundings, or six on either quick chart, compare commodity bids and forecast sea conditions, and book a finite cargo. Your ship advances across seasons as military orders resolve. On new tables, the Tide almanac shows where following winds accelerate the coast and which export road will close in the rain. Compare buyers and their forecast margins before sealing. An underway ship can compare sailing, sheltering and diverting against current bids. On new Great Soundings tables, the Packet service specialty earns council renown for long-haul deliveries to different importing ports. A ship can take one specialty and one supplied quayside concession. [Market rules and worked voyage](TRADE.md)

## ChatGPT Sites target

The local build also produces a server-backed Sites Worker. Run `npm.cmd run test:sites` to build it and test it against local D1. See [Sites architecture and release status](SITES.md).

## Google accounts

Use a dedicated Crownreach OAuth client. Complete the setup in your own Google Cloud project.

1. In **Google Auth Platform**, configure Branding and Audience for Crownreach. Select only **openid**, **email**, and **profile** under Data Access.
2. Under **Clients**, create an OAuth client of type **Web application**. Register the exact local redirect URI **http://localhost:4173/auth/google/callback**. For a future hosted origin, register **https://YOUR-CROWNREACH-HOST/auth/google/callback**, replacing the host with the final name. This server flow uses a redirect URI and requires no JavaScript origin registration.
3. Copy `.env.example` to `.env`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for this app and set `CROWNREACH_ORIGIN` to the exact origin without a path. Keep the credentials on the server.
4. For a local real-account check, run `node --env-file=.env server.mjs` and open **http://localhost:4173**. Choose **Sign in with Google**. Create a match, sign out, then sign in from a second profile with the same Google account and enter the same code. Separate Google accounts occupy separate seats.
5. A hosted instance requires `NODE_ENV=production`, `CROWNREACH_MODE=google`, an HTTPS `CROWNREACH_ORIGIN`, and a TLS endpoint routing requests to this Node process. Keep the backend loopback-bound behind a same-host reverse proxy, or set `HOST` to the interface the deployment needs. Set `CROWNREACH_DATA` to a private persistent directory. Production startup rejects playtest mode or missing credentials.

The server uses the authorization code grant with S256 PKCE, state and an OIDC nonce. The library verifies the ID token, including its signature against provider keys. The Google subject identifies the captain. The server stores hashed session identifiers, a display name and expiry. It discards provider tokens. The browser receives an HttpOnly, SameSite=Lax session cookie, marked Secure for HTTPS. Signing out invalidates it. The invite code locates a table. The authenticated account determines the seat.

See [Google’s OpenID Connect documentation](https://developers.google.com/identity/openid-connect/openid-connect) and the [openid-client project](https://github.com/panva/openid-client).

## Verification

```powershell
npm.cmd test
node scripts/soundings-audit.mjs
node tests/browser.mjs --soundings
node tests/browser.mjs --computers
npm.cmd run test:browser
npm.cmd run test:sites
npm.cmd run test:reconnect
npm.cmd run test:freight
npm.cmd run test:merchants
npm.cmd run audit:freight
npm.cmd run audit:balance -- 24
```

The browser suite uses a locally installed Chrome or Edge. If autodetection misses your installation, set `$env:CHROME_PATH` to its executable. It starts a temporary loopback server, plays complete matches in independent browser contexts, exercises account rejoin against a simulated issuer, and writes PNG evidence under [output/playwright](output/playwright). It closes its browser and servers on exit. See [the release checklist and results](QA.md).

Select a resource stamp to read its meaning. Tap or press Enter on **Estimated net** for the cargo calculation. The **Field guide** explains the board and house orders.

In **Market**, use **+** to bring your ship into view. On a narrow screen, **Locate destination on atlas** frames the buyer instead. You can move between quays with Tab and select one with Enter. **Replay last ship report** follows the actual voyage into port. Reduced motion shows the sailed track and the delivery stamp together.

## Structure and storage

| File | Responsibility |
| --- | --- |
| `engine.mjs` | Deterministic planning, supply, movement, battles, scoring, filtered views and automa |
| `server.mjs` | HTTP entry point, room membership, deadlines, persistence and public asset allowlist |
| `auth.mjs` | Google discovery, authorization transactions, cookie sessions and sign-out |
| `public/map.js` | Public geography, names, coordinates and routes |
| `public/atlas.js` | Engraved coastlines, terrain, heraldry and selectable provinces |
| `public/miniatures.js` | Original fixed-camera models for harbours, beacons, companies and sailing cutters |
| `public/icons.js` | Engraved order, resource, navigation, weather and house stamps |
| `public/app.js` | The chart table, order book, chronicle and reconnecting client |

The Windows runtime is a single-process Node server with no database setup or frontend build step. Atomic JSON replacements preserve local tables and sealed orders on restart. After restarting, live tables receive a fresh planning window. Tables expire after seven days without an update. Credentials, room data, caches and dependencies are excluded from Git. All game artwork is generated from the original local atlas code, and fonts use local system fallbacks. No external asset service is required.
