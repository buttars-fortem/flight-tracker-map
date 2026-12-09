# Frontend Exercise: Flight Track Map

**READ THIS ENTIRE INSTRUCTIONS DOCUMENT BEFORE DOING ANYTHING, AND REVIEW THE DESIGN BEFORE YOU BEGIN TO CODE.**

## Why this exercise

A resume or an interview only shows part of what someone can do. Plenty of good engineers don't come across well in either, and an interview rarely shows you what a company actually builds. This exercise tries to fix both. It's a chance to show what you can do with a real problem, and a preview of the work: the live map, the streaming tracks, and the controls are modeled on one of our main command-and-control (C2) interfaces. If it looks like work you'd enjoy, that's a good sign for both of us. Spend as much time on it as you think it's worth.

## Goal

Take a design and ship it. You get a pen.dev design, a running backend that simulates flight tracks and streams them over a WebSocket, and a bare SvelteKit starter. You build the frontend: a MapLibre map with the tracks on it and the panels in the design, working against the live stream.

Do all of the work with Claude Code from the terminal: the code, the components, fixes, refactors, and the edits to your docs. Your job is to plan, prompt, review, and correct, not to type the implementation yourself. That's the point, and the time estimate below assumes it. What we want to see is how you take a design to working software with Claude Code in the loop: your plan, how you steer it, what it gets wrong and how you catch it, and the judgment you add on top. If you have time and see a way to make the design better, do it — and tell us why.

**Time.** We assume you run Claude Code in auto mode: you prompt it, and it works through the edits and commands on its own without you approving each step or tending it. Expect 1.5–3 hours end to end for the required scope, implementing the design as it is: the low end if you're comfortable with Claude Code and the stack, the high end if Claude Code, pen.dev, or MapLibre is new to you. Much of that is Claude working. Your hands-on time (setting up, prompting, reviewing what it built, and running the checks) should be about 1–2 hours. We won't judge you on how long it took. Review is the part we care about most, so spend your time there rather than cutting it short. Changing the design and the bonus items are optional: if you're short on time, skip them and note in your plan what you would have done. Send it back when you're done. Required scope first; flair and bonuses after.

## Setup

- Create a **private** GitHub repo up front, before you write any code, add `brandonbuttars` as a collaborator (Settings → Collaborators), and push as you go
- Commit early and often: small, focused commits, one logical change each, with messages that say why. We read the history to see how you break up the work, so don't save it all for a few big commits at the end.
- Web app only, desktop browser (latest Chrome is enough). No mobile layout, nothing native.
- Build everything with Claude Code from the terminal — any model. If you fix something by hand, say so in your README and why Claude couldn't.
- No Claude Code? A similar agentic tool such as Codex or Cursor is fine. Tell us which one, and which model, at the top of your README. Point it at the starter's `CLAUDE.md` (other tools may not read it on their own). Everything below that says Claude Code applies to your tool. For the design, pen.dev's **Settings → MCP** lists the agents it can connect to. Codex CLI is one of them, alongside Gemini CLI, OpenCode CLI, and Kiro CLI; the list depends on your pen.dev version. Cursor isn't listed; pen.dev has a Cursor extension, but we haven't confirmed it gives Cursor's agent access to the design. If your tool can't connect, export PNGs of the Foundations page and the screens you're building and give those to it instead.
- Start from `frontend/` in this repo: client-only SvelteKit, Tailwind, shadcn-svelte, `maplibre-gl`, a Vite proxy to the backend, Prettier + ESLint, and a page that renders an empty map. Copy its contents, dotfiles included (`.nvmrc`, `.gitignore`, `.prettierignore`), into your own repo and build from there. Keep it client-only: no server routes, no `load` functions.
- Give Claude Code the exercise context in your own repo: copy this file to `docs/INSTRUCTIONS.md` and `backend/README.md` to `docs/backend.md`. The starter's `CLAUDE.md` tells Claude to read them, and only your repo is in front of it. The design stays open in pen.dev, where Claude reads it through the MCP.
- The starter is on SvelteKit 3, which replaced the `$lib` alias with `#lib` (Node subpath imports): `import { cn } from '#lib/utils.js'`. `$lib` imports fail to build.
- Node 26.13.1 (`.nvmrc` is in the starter); npm, pnpm, or yarn — your choice; the starter ships with pnpm, so delete `pnpm-lock.yaml` if you switch, and commit your lockfile
- Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`); no stores, no `export let`, no `on:` directives
- shadcn-svelte is the base component library (`pnpm dlx shadcn-svelte@latest add <name>`). Build the app's own components on top of it, not from hand-rolled markup. See "Components first" below.
- Metric units everywhere: meters and meters per second

## The design

`ux/flight-track-map.pen`. pen.dev provides a Pencil MCP server that lets Claude Code read the design directly. Use it — having Claude Code read the design is the intended workflow. You can export PNGs instead, but we don't recommend it.

To connect it:

1. Download the pen.dev desktop app from [pen.dev/downloads](https://www.pen.dev/downloads) (macOS, Windows x64, Linux). The free plan is enough: it includes the editor, local `.pen` files, and MCP access.
2. Open `ux/flight-track-map.pen` in it. The app has to stay running with the file open while Claude Code reads it.
3. In pen.dev, enable **Claude Code CLI** under **Settings → MCP**.
4. Start (or restart) Claude Code and run `/mcp` to confirm `pencil` is connected.

The free plan allows 5 days a month of designing with an agent, and each day Claude Code uses the MCP counts as one (calls on that day are unlimited). That's plenty for this exercise, but don't spread design reading across many days: have Claude read the design early, in one or two sessions, and capture what it learns in your plan.

Match the design's structure, layout, and behavior; pixel-perfect isn't required. Implementing it as it is is a complete answer. If you have time to make it yours and see an improvement — better hierarchy, a clearer interaction, motion that helps, a detail the design missed — make it, and note what you changed and why in your plan. Where the design is silent, make a sensible call and note that too. We'd rather see your taste than a tracing.

The design has two pages, and it's easy to miss that there's more than one. pen.dev opens on **Screens**. The current page's name sits at the bottom left of the window; click it to open the page list, then pick **Foundations** or **Screens**.

| The current page, bottom left                                                                                           | Click it to switch pages                                                                      |
| ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![pen.dev shows the current page's name, Screens, at the bottom left of the window](./docs/images/pen-pages-button.png) | ![Clicking it opens the page list: Foundations and Screens](./docs/images/pen-pages-menu.png) |

- **Foundations** — the design tokens and the reusable components: primitives like `ThreatBadge`, `ClassGlyph`, `TrackMarker`, `TrackRow`, `FieldRow`, `MetricTile`, `SegmentedItem`, `FilterToggle`, `RangeSlider` and `StatusPill`; the four panels with their variants; the app bar and map controls; and overlays like `Toast`, `Banner`, popovers and dialogs.
- **Screens** — one page (a map with an app bar and four panels) shown in 45 numbered states. They aren't 45 separate screens: each shows the same page in a different state, sometimes with an overlay on top.

**Components first.** Before you build the page, build the Foundations components that the required states use (see "Which states to build" below) as Svelte components in `src/lib/components/`, composed from the shadcn-svelte components in `components/ui`. Build the rest only if you take on a bonus that needs them. Use shadcn as the base for anything it already provides (buttons, toggles, selects, sliders, cards, badges, sheets), and write your own components for the layout and domain pieces the design repeats: panel frames, field rows, metric tiles, track rows, the threat badge (on top of shadcn's `Badge`) and the class glyphs. Then assemble the page from those components and drive every state from app state.

The purpose is that each design state becomes data, not markup. Once a panel takes its state from the app, "paused", "stopped" or "track selected" needs no new UI, and an overlay like the reconnect banner is an existing component plus a condition. It also keeps one look across the app and gives you a small, consistent component API to reason about. Extract a component when the design repeats a piece or when it makes a panel easier to read; don't wrap every shadcn component just to wrap it.

Keep the two levels separate. Small components (badges, glyphs, rows, tiles, the panel frame) take plain props and know nothing about the app. The panels read app state and call its actions directly, and pass plain values down to the small components. App state never gets threaded through layers of props.

**Which states to build.** Build screens **01–25**. Screens 26–45 (map tools, panel layout, and the dark theme) are bonus.

**Controls you see but don't need.** Screens 01–25 also show controls that belong to bonus features: panel drag handles and collapse buttons, and the app bar's tool buttons (Panels, Layers, Basemap, Polygons, Theme, Performance, Fullscreen). Leave them out or render them inactive; they only need to work if you build that bonus.

**Known quirks in the design.** Keyboard shortcut hints, like `⇧⌘A` in the tick-rate menu, belong to the keyboard-access bonus. The info toasts in screens 08 and 19 show a Retry button; only failed commands need one. The diagram in screen 25 writes the tick's time as `time`; the real field is `simTime`. When the design and `backend/README.md` disagree, the README wins.

**The map in the design is a picture.** The screens use a generated image as a stand-in for the map. Use the starter's OpenFreeMap basemap; don't restyle it to match the image.

**Markers.** `TrackMarker` and `ClassGlyph` on the Foundations page are the visual reference for markers, whether you draw them as MapLibre layers or as HTML markers.

## The backend

In this repo under `backend/`. From that folder, install and start with your package manager (e.g. `pnpm install && pnpm start`). It listens on port 3000; the starter's dev server proxies `/api` and `/ws` to it, so use relative URLs. Don't modify it. The full contract is in `backend/README.md`; the short version:

**It sends you** (WebSocket at `/ws`, JSON with a `type` field):

- `snapshot` on connect, and again whenever the track set regenerates: `status`, `simTime`, `speed`, `tickRate`, `trackCount`, saved `filters`, and every track's definition — `id` (`TRK-01` … `TRK-50`), `classification` (`drone` | `plane` | `bird` | `unknown`), `threat` (`threat` | `unknown` | `friendly`), `waypoints` (`{ lat, lon }`, a closed loop), `altitude` (m), `baseSpeed` (m/s), `lapDuration` (s)
- `tick` at the configured tick rate (1 / 4 / 10 / 16 Hz, default 4), in every status: `status`, `simTime`, and each track's live `lat`, `lon`, `altitude`, `speed`, `heading` (degrees, 0 = north, clockwise), `progress` (0–1 through its current lap)

**You tell it** (REST under `/api`, JSON):

| Endpoint                                         | Purpose                                                          |
| ------------------------------------------------ | ---------------------------------------------------------------- |
| `POST /api/simulation/play` · `/pause` · `/stop` | Change state. Stop resets time to 0 and tracks to their start.   |
| `PUT /api/simulation/time`                       | Scrub to a sim time (0–120 s), in any state                      |
| `PUT /api/simulation/speed`                      | 0.5 / 1 / 2 / 4                                                  |
| `PUT /api/simulation/tick-rate`                  | 1 / 4 / 10 / 16                                                  |
| `PUT /api/settings/track-count`                  | 1–50; rejected with 409 unless stopped; regenerates the tracks   |
| `PUT /api/settings/filters`                      | Save your filter state (any JSON object) so it survives a reload |
| `GET /api/state`                                 | The current state, shaped like a `snapshot`                      |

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
- Altitude visible on the map, as in the design's marker labels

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
- Click a column header to sort the list by it; click again to reverse. Each row's eye toggle hides that track on the map independently of the filters; a hidden track keeps advancing, and the hidden count is shown separately from the filter count.
- Details panel shows the selected track live: id, classification, threat, altitude, speed, heading, lat/lon, progress. When nothing is selected it shows its empty state, as in the design.
- While something is selected, every other marker (and trail, if shown) fades to 0.5 opacity
- Follow: the Details panel's Follow button locks the camera onto the selected track and pans with it every tick; dragging the map or pressing Follow again releases it. Center pans to the track once. The fit-to-bounds control under the compass frames all visible tracks.
- Selection clears on Stop and when the selected track gets filtered out

**Don't** — these are the mistakes a first pass usually makes

- Don't run a client-side clock or advance `simTime` yourself. The latest `tick` is the truth; anything smoother is interpolation toward it, not a second simulation.
- Don't recreate map sources or layers on every tick. Add them once; update with `setData` (or marker `setLngLat`) per tick.
- Don't open the WebSocket in a component that re-mounts. Create it once in a module, close it in an `$effect` cleanup and on `import.meta.hot?.dispose`.
- Don't put app state in a Svelte store or scatter it through props. One `$state` object in a `.svelte.ts` module; panels read it and call actions on it, and small components get plain props.
- Don't derive filter results in every component. One `$derived` list of visible tracks, read everywhere.
- Don't hardcode `localhost:3000`. Relative `/api` and `/ws` through the proxy.
- Don't write the UI before Claude Code has read the design. First prompt: have it read `ux/flight-track-map.pen` through the `pencil` MCP, list the Foundations components and the states on the Screens page, and summarize the layout back to you.
- Don't build panels as one big file of inline markup. Build the Foundations components first and compose the panels from them.

**Suggested structure** — not required, but it maps cleanly onto the requirements

- `src/lib/stream.svelte.ts` — the WebSocket client; owns the connection, parses `snapshot` and `tick`, exposes the latest
- `src/lib/sim.svelte.ts` — app state (`$state`): status, simTime, speed, tickRate, tracks, filters, selection, UI toggles; actions that call `/api`
- `src/lib/map/` — MapLibre setup, source and layer management, per-tick updates, icon handling
- `src/lib/components/ui/` — shadcn-svelte's components, as generated
- `src/lib/components/` — your app components from the Foundations page (badges, glyphs, rows, tiles, panel frame), built on `components/ui`
- `src/lib/components/panels/` — the four panels, composed from those components

## Deliver

- Your frontend in its own private GitHub repo (the starter copied in, not a fork of this one), with `brandonbuttars` added as a collaborator. Keep it private; please don't publish your solution. When it's ready, email Buttars at **[brandon.buttars@fortemtech.com](mailto:brandon.buttars@fortemtech.com)** with the repo URL, since a GitHub invite alone doesn't tell us you're done.
- `docs/plan/` committed before your first feature commit and kept honest as you go: what you'll build in what order, your state shape, what you changed in the design and why, what you cut
- `install` then `dev` runs it cold against the backend, no other setup
- `README.md`: the AI tool and model you used, prerequisites and run steps, decisions and trade-offs, and how you worked with Claude Code — how you prompted it, what it generated, what you corrected and why
- Clean, meaningful commits made as you worked, not squashed at the end — we'll read them to see how you broke the work up
- Questions: email the same address. We'll answer anything about the backend or the design; we won't answer "how should I build X."

### Suggested order

1. Create your repo, copy the starter in, add `docs/INSTRUCTIONS.md` and `docs/backend.md`, run it against the backend, confirm the map renders; write and commit the plan
2. The Foundations components the required states use, on top of shadcn-svelte
3. WebSocket client; markers moving
4. Trails, selection, details
5. Simulation controls
6. Filters and track list
7. Polish, flair, README

### Done means

Check every one of these yourself before you send it. We will.

- [ ] `install` then `dev` with the backend running: map, markers, panels appear, no console errors
- [ ] Two tabs open: play/pause/scrub in one, the other follows
- [ ] Tick rate 1 Hz: markers move smoothly, not in one-second jumps. Tick rate 16 Hz: no stutter, no climbing memory.
- [ ] Track count input is disabled while playing or paused; while stopped, changing it regenerates the tracks
- [ ] Scrub backward: trails shorten. Stop: trails clear, time reads 0, selection clears.
- [ ] Select a track from the map, then deselect from the list, then the reverse; details panel updates live while selected; everything else at 0.5 opacity
- [ ] Filter to one classification, wait, clear the filter: hidden tracks reappear where they are now, not at their start
- [ ] Follow a track: the camera stays on it as it moves, and dragging the map releases it. Sort the list and hide a row: both hold across ticks, and the hidden track keeps advancing.
- [ ] Reload the page: saved filters come back
- [ ] Edit and save a component five times: the Network tab shows one open WebSocket, not six
- [ ] `docs/plan/` was committed before the first feature commit and reflects what actually shipped, including design changes
- [ ] README runs cold and says how you worked with Claude Code

## What we look at

- **How you work with AI** — the plan, how you steered Claude Code, what it got wrong and how you caught it
- **Design to software** — does it look and behave like the design, and if you changed it, are the changes improvements you can defend
- **Your flair**, if you added any — the details nobody asked for, and whether they help
- **State and the stream** — one app state, server as source of truth, motion that holds up across tick rates
- **Components** — reusable components built on shadcn-svelte and matching the Foundations page, with a consistent API; panels composed from them, not repeated markup
- **Svelte 5 craft** — runes, clean component boundaries, map lifecycle separated from app state, nothing leaked on teardown
- **Readability** — minimal, self-documenting code; a README we can run cold

## Bonus

None required, and none needed for a strong submission. Only after the required scope is solid, and only if you have time; a solid required scope beats a rushed bonus.

- **Your own take on the design** — change the design itself to add your flair: open `ux/flight-track-map.pen` in the pen.dev app and make the edits through the Pencil MCP with Claude Code (not by hand-editing or exporting). Commit the updated `.pen` to your repo, build to it, and note what you changed and why in `docs/plan/`.
- Layer visibility panel — markers, trails, altitude labels, basemap labels
- Draggable panels that snap to the nearest corner on resize
- Basemap switcher between several styles without losing tracks, trails, selection, or camera
- Dark and light theme including the basemap (OpenFreeMap hosts light styles only; for dark, serve your own style JSON pointed at its tiles)
- Custom labeled points and drawn polygons (e.g. a no-fly zone), client state only
- Keyboard-accessible controls
- **Performance panel** — a sheet that slides out from the right, closed by default, with live metrics so you can see what tick rate, track count, and trails cost: FPS and frame time, per-tick render cost (`performance.mark` from message receipt to map update), JS heap (`performance.memory`, Chrome-only), received vs configured tick rate. Extras: long frames, socket bytes/s, interpolation lag, DOM node count.
