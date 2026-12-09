# Frontend Exercise: Flight Track Map

**READ THIS ENTIRE INSTRUCTIONS DOCUMENT BEFORE DOING ANYTHING, AND REVIEW THE DESIGN BEFORE YOU BEGIN TO CODE.**

## Goal

Take a design and ship it. You get a pen.dev design, a running backend that simulates flight tracks and streams them over a WebSocket, and a bare SvelteKit starter. You build the frontend: a MapLibre map with the tracks on it and the panels in the design, working against the live stream.

We expect you to build most or all of it with AI. That's the point. What we want to see is how you take a design to working software with Claude Code in the loop: your plan, how you steer it, what it gets wrong and how you catch it, and the judgment you add on top. Where you see a way to make the design better, do it — and tell us why.

A first pass with Claude Code takes about an hour. Plan on 3–4 hours total to review what it built properly, make it yours, and write it up. You have one week from receiving this. Required scope first; flair and bonuses after.

## Setup

- Create your public GitHub repo up front, before you write any code, and push as you go
- Commit early and often: small, focused commits, one logical change each, with messages that say why. We read the history to see how you break up the work, so don't save it all for a few big commits at the end.
- Web app only, desktop browser (latest Chrome is enough). No mobile layout, nothing native.
- Build it with Claude Code from the terminal — any model
- Start from `frontend/` in this repo: client-only SvelteKit, Tailwind, shadcn-svelte, `maplibre-gl`, a Vite proxy to the backend, Prettier + ESLint, and a page that renders an empty map. Copy its contents, dotfiles included (`.nvmrc`, `.gitignore`, `.prettierignore`), into your own repo and build from there. Keep it client-only: no server routes, no `load` functions.
- The starter is on SvelteKit 3, which replaced the `$lib` alias with `#lib` (Node subpath imports): `import { cn } from '#lib/utils.js'`. `$lib` imports fail to build.
- Node 26.13.1 (`.nvmrc` is in the starter); npm, pnpm, or yarn — your choice; the starter ships with pnpm, so delete `pnpm-lock.yaml` if you switch, and commit your lockfile
- Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`); no stores, no `export let`, no `on:` directives
- Build panels from shadcn-svelte components (`pnpm dlx shadcn-svelte@latest add <name>`), not hand-rolled markup
- Metric units everywhere: meters and meters per second

## The design

`ux/flight-track-map.pen`. Download the pen.dev desktop app from [pen.dev](https://www.pen.dev/) to open it. pen.dev provides a Pencil MCP server that lets Claude Code read the design directly; it's registered in Claude Code as `pencil` when the app is running (check with `/mcp`). Use it — having Claude Code read the design is the intended workflow. You can export PNGs instead, but we don't recommend it.

Match the design's structure, layout, and behavior; pixel-perfect isn't required. Then make it yours: if you see an improvement — better hierarchy, a clearer interaction, motion that helps, a detail the design missed — make it, and note what you changed and why in your plan. Where the design is silent, make a sensible call and note that too. We'd rather see your taste than a tracing.

## The backend

In this repo under `backend/`. From that folder, install and start with your package manager (e.g. `pnpm install && pnpm start`). It listens on port 3000; the starter's dev server proxies `/api` and `/ws` to it, so use relative URLs. Don't modify it. The full contract is in `backend/README.md`; the short version:

**It sends you** (WebSocket at `/ws`, JSON with a `type` field):

- `snapshot` on connect, and again whenever the track set regenerates: `status`, `simTime`, `speed`, `tickRate`, `trackCount`, saved `filters`, and every track's definition — `id` (`TRK-01` … `TRK-50`), `classification` (`drone` | `plane` | `bird` | `unknown`), `threat` (`threat` | `unknown` | `friendly`), `waypoints` (`{ lat, lon }`, a closed loop), `altitude` (m), `baseSpeed` (m/s), `lapDuration` (s)
- `tick` at the configured tick rate (1 / 4 / 10 / 16 Hz, default 4), in every status: `status`, `simTime`, and each track's live `lat`, `lon`, `altitude`, `speed`, `heading` (degrees, 0 = north, clockwise), `progress` (0–1 through its current lap)

**You tell it** (REST under `/api`, JSON):

| Endpoint | Purpose |
| --- | --- |
| `POST /api/simulation/play` · `/pause` · `/stop` | Change state. Stop resets time to 0 and tracks to their start. |
| `PUT /api/simulation/time` | Scrub to a sim time (0–120 s), in any state |
| `PUT /api/simulation/speed` | 0.5 / 1 / 2 / 4 |
| `PUT /api/simulation/tick-rate` | 1 / 4 / 10 / 16 |
| `PUT /api/settings/track-count` | 1–50; rejected with 409 unless stopped; regenerates the tracks |
| `PUT /api/settings/filters` | Save your filter state (any JSON object) so it survives a reload |
| `GET /api/state` | The current state, shaped like a `snapshot` |

The server is the source of truth. It owns the clock; the sim runs 120 s and wraps. The client never runs a clock of its own — it renders what the stream says, and sends commands.

## What to build

The design shows the panels. This is the behavior it can't show.

**Startup and stream**

- Open the WebSocket, build all state from the `snapshot`, apply the saved filters it carries, then render from `tick` messages
- Close the socket and clear any timers on teardown, including dev-server hot reload — one socket, never a growing pile
- Motion should look good at every tick rate: smooth at 1 Hz, stable at 16 Hz. How you get there (interpolate, snap, something else) is yours to decide and explain.

**Map**

- Centered on `40.347600, -111.758776` (MapLibre takes `[lng, lat]`), zoom and compass controls
- One marker per track: icon by classification, rotated to heading, colored by threat — `threat` red, `unknown` gold, `friendly` blue. The four classification glyphs from the design are in `frontend/static/icons/` (served at `/icons/drone.svg`, `/icons/plane.svg`, `/icons/bird.svg`, `/icons/unknown.svg`): 24×24, black on transparent, so they can be tinted. SDF icons with `icon-color`, pre-rendered variants, or HTML markers — your call; use the design's hex values.
- Trail behind a marker shows only the path travelled so far in the current lap: grows as it moves, shortens on rewind, clears on stop and when the lap loops. Off by default except for the selected track; a "Show all trails" toggle turns them on for every visible track.
- Altitude visible on the map — follow the design

**Simulation controls**

- Play / Pause / Stop, enabled by state; track count editable only while stopped; speed and tick rate selectors; a timeline scrubber that markers and trails follow; elapsed / total (120 s) readout

**Filters**

- Classification and threat (multi-select), speed range, altitude range; AND across fields; cleared = no restriction
- Hides non-matching markers and trails; shows visible / total; clear-all
- Filtered-out tracks keep advancing — un-filtering shows where they are now, not where they started
- Filtering happens in the client; save changes through the API so they survive a reload

**Selection**

- Click a marker or a list row to select; both views reflect it. Click it again, or empty map, to deselect. One at a time.
- Track list shows every track passing the filters: id, classification, threat, current speed
- Details panel shows the selected track live: id, classification, threat, altitude, speed, heading, lat/lon, progress. Empty or hidden when nothing is selected.
- While something is selected, every other marker (and trail, if shown) fades to 0.5 opacity
- Selection clears on Stop and when the selected track gets filtered out

**Don't** — these are the mistakes a first pass usually makes

- Don't run a client-side clock or advance `simTime` yourself. The latest `tick` is the truth; anything smoother is interpolation toward it, not a second simulation.
- Don't recreate map sources or layers on every tick. Add them once; update with `setData` (or marker `setLngLat`) per tick.
- Don't open the WebSocket in a component that re-mounts. Create it once in a module, close it in an `$effect` cleanup and on `import.meta.hot?.dispose`.
- Don't put app state in a Svelte store or scatter it through props. One `$state` object in a `.svelte.ts` module; components read it and call actions on it.
- Don't derive filter results in every component. One `$derived` list of visible tracks, read everywhere.
- Don't hardcode `localhost:3000`. Relative `/api` and `/ws` through the proxy.
- Don't write the UI before Claude Code has read the design. First prompt: have it list every frame and component in `ux/flight-track-map.pen` through the `pencil` MCP and summarize the layout back to you.

**Suggested structure** — not required, but it maps cleanly onto the requirements

- `src/lib/stream.svelte.ts` — the WebSocket client; owns the connection, parses `snapshot` and `tick`, exposes the latest
- `src/lib/sim.svelte.ts` — app state (`$state`): status, simTime, speed, tickRate, tracks, filters, selection, UI toggles; actions that call `/api`
- `src/lib/map/` — MapLibre setup, source and layer management, per-tick updates, icon handling
- `src/lib/components/` — the panels, built from `components/ui`

## Deliver

- Your frontend in its own public GitHub repo (the starter copied in, not a fork of this one). Email the URL to Buttars at **[brandon.buttars@fortemtech.com](mailto:brandon.buttars@fortemtech.com)**.
- `docs/plan/` committed before your first feature commit and kept honest as you go: what you'll build in what order, your state shape, what you changed in the design and why, what you cut
- `install` then `dev` runs it cold against the backend, no other setup
- `README.md`: prerequisites and run steps, decisions and trade-offs, and how you worked with Claude Code — how you prompted it, what it generated, what you corrected and why
- Clean, meaningful commits made as you worked, not squashed at the end — we'll read them to see how you broke the work up
- Questions: email the same address. We'll answer anything about the backend or the design; we won't answer "how should I build X."

### Suggested order

1. Create your repo, copy the starter in, run it against the backend, confirm the map renders; write and commit the plan
2. WebSocket client; markers moving
3. Trails, selection, details
4. Simulation controls
5. Filters and track list
6. Polish, flair, README

### Done means

Check every one of these yourself before you send it. We will.

- [ ] `install` then `dev` with the backend running: map, markers, panels appear, no console errors
- [ ] Two tabs open: play/pause/scrub in one, the other follows
- [ ] Tick rate 1 Hz: markers move smoothly, not in one-second jumps. Tick rate 16 Hz: no stutter, no climbing memory.
- [ ] Track count input is disabled while playing or paused; while stopped, changing it regenerates the tracks
- [ ] Scrub backward: trails shorten. Stop: trails clear, time reads 0, selection clears.
- [ ] Select a track from the map, then deselect from the list, then the reverse; details panel updates live while selected; everything else at 0.5 opacity
- [ ] Filter to one classification, wait, clear the filter: hidden tracks reappear where they are now, not at their start
- [ ] Reload the page: saved filters come back
- [ ] Edit and save a component five times: the Network tab shows one open WebSocket, not six
- [ ] `docs/plan/` was committed before the first feature commit and reflects what actually shipped, including design changes
- [ ] README runs cold and says how you worked with Claude Code

## What we look at

- **How you work with AI** — the plan, how you steered Claude Code, what it got wrong and how you caught it
- **Design to software** — does it look and behave like the design, and are your changes to it improvements you can defend
- **Your flair** — the details you added that nobody asked for, and whether they help
- **State and the stream** — one app state, server as source of truth, motion that holds up across tick rates
- **Svelte 5 craft** — runes, clean component boundaries, map lifecycle separated from app state, nothing leaked on teardown
- **Readability** — minimal, self-documenting code; a README we can run cold

## Bonus

None required. Only after the required scope is solid.

- **Your own take on the design** — change the design itself to add your flair: open `ux/flight-track-map.pen` in the pen.dev app and make the edits through the Pencil MCP with Claude Code (not by hand-editing or exporting). Commit the updated `.pen` to your repo, build to it, and note what you changed and why in `docs/plan/`.
- Follow mode (camera locks to the selected track); fit-to-bounds
- Sortable track list; per-track show/hide independent of filters
- Layer visibility panel — markers, trails, altitude labels, basemap labels
- Draggable panels that snap to the nearest corner on resize
- Basemap switcher between several styles without losing tracks, trails, selection, or camera
- Dark and light theme including the basemap (OpenFreeMap hosts light styles only; for dark, serve your own style JSON pointed at its tiles)
- Custom labeled points and drawn polygons (e.g. a no-fly zone), client state only
- Compose shadcn-svelte primitives into your own app-level components with a consistent API
- Keyboard-accessible controls
- **Performance panel** — a sheet that slides out from the right, closed by default, with live metrics so you can see what tick rate, track count, and trails cost: FPS and frame time, per-tick render cost (`performance.mark` from message receipt to map update), JS heap (`performance.memory`, Chrome-only), received vs configured tick rate. Extras: long frames, socket bytes/s, interpolation lag, DOM node count.
