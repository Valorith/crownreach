# Pearl Narrows private preview

## Play on Windows

From the Crownreach checkout with Node 24 and the installed dependencies, run `npm.cmd run world:preview` and open `http://127.0.0.1:4190`. Choose **Founding crown** in one browser profile and **Free merchant** in another. Return with the same profiles. Ctrl+C stops the local server. Restart the same command to reopen the world.

The command runs the release Worker in workerd with local D1 at `.crownreach/private-world-preview/d1`. A loopback adapter supplies a synthetic Site owner, so two profiles can exercise the private trial without signing into a hosted account. The adapter accepts requests only at the exact loopback host and port. The SQLite pilot on port 4188 and the match game have separate databases and cookies.

## What survives closing the browser

Each charter uses the allowlisted Site owner plus its own random host-only, HttpOnly, Secure cookie. D1 stores the token digest, seat and private return checkpoint. Founding twice from one profile reopens its charter. Other profiles belonging to the same owner receive only the public map and their own private view. Clearing a profile cookie loses access to that particular charter. Cross-device recovery is outside this owner trial.

Founding, filing or revising orders, changing moorings, acknowledging a return, and settling a tide use the same world revision. A D1 batch guards all associated updates against that revision. Contending requests recompute against the latest state. The Worker runs the existing Pearl Narrows engine and stores each settled tide once. On the next visit, a request settles up to 24 missed tides from their original deadlines; a long absence can require another request. There is no unattended writer in this candidate.

## Verify and package

- `npm.cmd run world:preview:test` checks the release access boundary and exercises concurrent filings, settlement, late founding and rejoin against a disposable D1 database. It compares serialized private views with the existing SQLite rules at the same tides.
- `npm.cmd run world:preview:browser -- --wall-clock` founds and recovers a charter through Chrome and the real-clock release Worker.
- `npm.cmd run world:preview:browser` runs both opening paths through separate desktop and phone-emulated profiles, twice replacing the workerd process while the profiles are closed.
- `npm.cmd run world:preview:browser -- --atlas` plays the blockade and the two-course relief decision through tide 52. The longer browser scenarios use a controllable clock supplied to a separate test entry. Tests remove their disposable D1 directories on exit.
- `npm.cmd run world:preview:build` writes the standalone ES-module Worker to `world/preview/dist/server/index.js` and the isolated Drizzle migration plus metadata to `world/preview/dist/.openai/drizzle/`. The release entry uses wall-clock time. Its only application routes are chart assets, state, founding, orders, mooring and return acknowledgement.

## Gate for an actual owner-private Site

The bundle has no Site project ID. A live trial requires authorization for its own owner-private Site, a fresh D1 binding named `WORLD_DB`, and two server-side settings: `PREVIEW_ORIGIN` (the exact HTTPS Site origin, without a trailing slash) and `PREVIEW_OWNER_ID` (the verified Site-scoped native owner ID). Obtain the ID for that new Site; IDs are scoped per Site. The Worker requires the configured origin and authenticated owner on assets and gameplay API requests. The hosted ingress must supply the native identity boundary. Service access alone does not establish a player identity.

After authorization, use the new Site's separate source checkout and hosting manifest, set its D1 binding, apply only this preview migration and verify the owner gate and return on the actual origin. The root manifest belongs to the public match game. The clock-trial checkout and its migration belong to the terminal fixture. Neither is a preview deployment target. No OAuth client, scheduled job, or hosted database is needed for the local checks.
