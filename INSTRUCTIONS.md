# Frontend Exercise: Flight Track Map

**READ THIS ENTIRE INSTRUCTIONS DOCUMENT BEFORE DOING ANYTHING, AND REVIEW THE DESIGN BEFORE YOU BEGIN TO CODE.**

## Why this exercise

A resume or an interview only shows part of what someone can do. Plenty of good engineers don't come across well in either, and an interview rarely shows you what a company actually builds. This exercise tries to fix both. It's a chance to show what you can do with a real problem, and a preview of the work: the live map, the streaming tracks, and the controls are modeled on one of our main command-and-control (C2) interfaces. If it looks like work you'd enjoy, that's a good sign for both of us. Spend as much time on it as you think it's worth.

## Goal

Take a design and ship it. You get a pen.dev design, a running backend that simulates flight tracks and streams them over a WebSocket, and a bare SvelteKit starter. You build the frontend: a MapLibre map with the tracks on it and the panels in the design, working against the live stream.

Do all of the work with Claude Code from the terminal, in auto mode. Claude writes the code and your README. The plan in `PLAN.md` is up to you: write it yourself or have Claude write it, whichever you prefer. You decide what to build, prompt, review, and correct. What we want to see is how you take a design to working software with Claude in the loop: your plan, how you steer it, what it gets wrong and how you catch it. If you fix something by hand, say so in your README and why.

**Time.** Expect 1.5–3 hours end to end for the required scope, about 1–2 of them hands-on: the low end if you know Claude Code and the stack, the high end if they're new to you. We won't judge you on how long it took. Review is what we care about most, so spend your time there. Design changes and bonuses are optional. Send it back when you're done.

**No Claude Code?** Codex, Cursor, or a similar agentic tool is fine. Name the tool and model in your README, and point it at the repo's `CLAUDE.md`, which it may not read on its own. pen.dev's **Settings → MCP** lists the agents it can connect to the design, including Codex CLI; Cursor isn't listed. If yours can't connect, export PNGs of the Foundations page and the screens you're building instead.

## What's in this repo

- `backend/` — the finished server. Don't modify it; its contract is in `backend/README.md`.
- `frontend/` — the SvelteKit starter, where all your code goes.
- `ux/flight-track-map.pen` — the design.
- `PLAN.md` and `README.md` — your plan and your write-up. Both start as templates.
- `CLAUDE.md` — context for Claude Code: what to read, where to work, the stack rules.
- `docs/` — notes for the exercise's maintainers; you can ignore it.
- `LICENSE` — what you may do with this repo: keep a private copy to complete the exercise and share it with us, never public.

## Setup

1. Make your own private copy from this template:
   1. On [this repo's GitHub page](https://github.com/buttars-fortem/flight-tracker-map), click **Use this template → Create a new repository**. Make yourself the owner, choose **Private**, and leave "Include all branches" off.
   2. In your new repo, go to **Settings → Collaborators** and add `brandonbuttars`.
   3. Clone it: `git clone <your new repo URL>`, then `cd` into it.

   Use the template rather than forking: a fork of a public repo can't be private.
2. Work in that copy with its structure as it is. All your code goes in `frontend/`; don't modify `backend/`. The repo's `CLAUDE.md` points Claude at these instructions, the backend contract, and the design, and holds the stack rules (Svelte 5 runes, `#lib` imports, shadcn-svelte, Node 26.13.1).
3. Start the backend with `cd backend && pnpm install && pnpm start` (port 3000), and the frontend with `cd frontend && pnpm install && pnpm dev`. `/api` and `/ws` are proxied to the backend, so use relative URLs.
4. Connect the design (next section).
5. Push as you go, in small, focused commits with messages that say why; we read the history.

Desktop Chrome only. Metric units everywhere.

## The design

`ux/flight-track-map.pen`. Claude Code reads it directly through pen.dev's MCP server, `pencil`:

1. Download the pen.dev desktop app from [pen.dev/downloads](https://www.pen.dev/downloads) (macOS, Windows x64, Linux). The free plan is enough.
2. Open `ux/flight-track-map.pen` and keep the app running while Claude reads it.
3. In pen.dev, enable **Claude Code CLI** under **Settings → MCP**.
4. Restart Claude Code and run `/mcp` to confirm `pencil` is connected.

**Free plan limit.** pen.dev's free plan lets an agent use its MCP on up to 5 days a month, with unlimited calls on each of those days. That's plenty here: have Claude read the design early, in one or two sessions, and save what it learns in your plan so you don't need to come back to it every day.

The design has two pages, and it's easy to miss that there's more than one. pen.dev opens on **Screens**; click the page name at the bottom left to switch.

| The current page, bottom left                                                                                           | Click it to switch pages                                                                      |
| ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![pen.dev shows the current page's name, Screens, at the bottom left of the window](./docs/images/pen-pages-button.png) | ![Clicking it opens the page list: Foundations and Screens](./docs/images/pen-pages-menu.png) |

- **Foundations** — the design tokens and the reusable components: badges, glyphs, track rows, field rows, tiles, the four panels, the app bar, and overlays like toasts and banners.
- **Screens** — one page (a map, an app bar, and four panels) shown in 45 numbered states.

**Build screens 01–25.** Screens 26–45 (map tools, panel layout, dark theme) are bonus. Panel drag handles, collapse buttons, and the app bar's tool buttons belong to those bonuses: leave them out or render them inactive.

**Components first.** Build the Foundations components the required screens use, on top of shadcn-svelte, then compose the panels from them. Every screen state then comes from app state, not new markup. Small components take plain props; panels read app state and call its actions.

Your first prompt should have Claude read the design and summarize the components and screens back to you. Then write the plan in `PLAN.md`, or have Claude write it and review it, and commit it before any feature work. Match the design's structure, layout, and behavior; pixel-perfect isn't required. Implementing it as it is is a complete answer; if you improve something, note what and why in your plan.

**Notes on the design**

- The map in the screens is a stand-in image. Use the starter's OpenFreeMap basemap.
- `TrackMarker` and `ClassGlyph` are the reference for markers, whether you draw them as MapLibre layers or HTML markers.
- Keyboard shortcut hints belong to the keyboard bonus. The info toasts in screens 08 and 19 don't need a Retry button.
- Screen 25 writes the tick's time as `time`; the real field is `simTime`. Where the design and `backend/README.md` disagree, `backend/README.md` wins.

## The backend

In this repo under `backend/`. Don't modify it. The full contract is in `backend/README.md`; the short version:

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

The server owns the clock; the sim runs 120 s and wraps. The client never runs a clock of its own: it renders what the stream says and sends commands.

## What to build

The design shows the panels. This is the behavior it can't show.

**Stream**

- Build all state from the `snapshot` (including its saved filters), then render from `tick` messages
- One socket, closed on teardown and on dev-server hot reload
- Motion looks good at every tick rate: smooth at 1 Hz, stable at 16 Hz. How you get there is yours to decide and explain.

**Map**

- Centered on `40.347600, -111.758776` (MapLibre takes `[lng, lat]`), with zoom and compass controls
- One marker per track: icon by classification, rotated to heading, colored by threat (`threat` red, `unknown` gold, `friendly` blue, using the design's hex values). The four glyphs are in `frontend/static/icons/` (served at `/icons/<classification>.svg`) as 24×24 black-on-transparent SVGs, ready to tint.
- Trails show only the current lap so far: they grow as the track moves, shorten on rewind, and clear on stop and when the lap loops. Off by default except for the selected track; "Show all trails" turns them on for every visible track.
- Altitude visible on the map, as in the design's marker labels

**Simulation controls**

- Play / Pause / Stop, enabled by state; track count editable only while stopped; speed and tick-rate selectors; a timeline scrubber that markers and trails follow; elapsed / total (120 s)

**Filters**

- Classification and threat (multi-select), speed range, altitude range; AND across fields; cleared means no restriction
- Hides non-matching markers and trails; shows visible / total; clear-all
- Filtered-out tracks keep advancing, so un-filtering shows them where they are now
- Filtering happens in the client; save changes through the API so they survive a reload

**Selection and tracks**

- Click a marker or a list row to select; both views reflect it. Click it again, or empty map, to deselect.
- The track list shows every track passing the filters (id, classification, threat, current speed). Click a column header to sort; click again to reverse. Each row's eye toggle hides that track on the map independently of the filters; the hidden count is shown separately.
- The Details panel shows the selected track live, or its empty state when nothing is selected
- While a track is selected, everything else fades to 0.5 opacity
- Follow locks the camera onto the selected track until you drag the map or press it again; Center pans to it once; fit-to-bounds frames all visible tracks
- Selection clears on Stop and when the selected track is filtered out

**Don't** — the mistakes a first pass usually makes

- Don't run a client-side clock or advance `simTime` yourself; anything smoother than the ticks is interpolation toward them
- Don't recreate map sources or layers every tick; add them once and update them
- Don't open the WebSocket in a component that re-mounts; create it once in a module
- Don't put app state in a Svelte store or thread it through props; one `$state` object in a `.svelte.ts` module
- Don't hardcode `localhost:3000`

## Deliver

- Your private copy of this repo, shared with `brandonbuttars`. When it's ready, email Buttars at **[brandon.buttars@fortemtech.com](mailto:brandon.buttars@fortemtech.com)** with the URL; a GitHub invite alone doesn't tell us you're done. Please don't make it public.
- `PLAN.md` at the repo root, committed before your first feature commit and kept honest: what you'll build in what order, your state shape, any design changes, and what you cut
- `install` then `dev` in `frontend/` runs it cold against the backend
- `README.md` at the repo root, completed by Claude: keep "How to run" (update it if your setup changes), and fill in the tool and model you used, your decisions and trade-offs, and how you worked with Claude Code: how you prompted it, what it got wrong, and what you corrected
- Questions: email the same address. We'll answer anything about the backend or the design, but not "how should I build X."

### Done means

Check every one of these yourself before you send it. We will.

- [ ] `install` then `dev` with the backend running: map, markers, and panels appear, no console errors
- [ ] Two tabs open: play/pause/scrub in one, the other follows
- [ ] 1 Hz: markers move smoothly, not in jumps. 16 Hz: no stutter, no climbing memory.
- [ ] Track count is disabled while playing or paused; while stopped, changing it regenerates the tracks
- [ ] Scrub backward: trails shorten. Stop: trails clear, time reads 0, selection clears.
- [ ] Select from the map, deselect from the list, then the reverse; details update live; everything else at 0.5 opacity
- [ ] Filter to one classification, wait, clear it: hidden tracks reappear where they are now
- [ ] Follow a track, sort the list, hide a row: each holds across ticks
- [ ] Reload: saved filters come back
- [ ] Edit and save a component five times: one open WebSocket, not six
- [ ] `PLAN.md` was committed first and matches what shipped

## What we look at

- **How you work with AI** — your plan, how you steered Claude, what it got wrong and how you caught it
- **Design to software** — does it look and behave like the design, and are any changes improvements you can defend
- **State and the stream** — one app state, the server as the source of truth, motion that holds up across tick rates
- **Components** — reusable components on shadcn-svelte, matching the Foundations page; panels built from them
- **Craft and readability** — clean Svelte 5, map lifecycle separate from app state, nothing leaked on teardown, a README we can run cold
- **Your flair**, if you added any

## Bonus

None required, and none needed for a strong submission. A solid required scope beats a rushed bonus.

- **Your own take on the design** — edit `ux/flight-track-map.pen` through the Pencil MCP with Claude Code, commit the updated file, build to it, and note what you changed and why
- Layer visibility, draggable panels, and a basemap switcher that keeps tracks, trails, selection, and camera
- Dark and light theme, including the basemap (OpenFreeMap hosts light styles only; for dark, serve your own style JSON pointed at its tiles)
- Labeled points and drawn polygons (e.g. a no-fly zone), client state only
- Keyboard-accessible controls
- **Performance panel** — a sheet from the right showing FPS, per-tick render cost, JS heap, and received vs. configured tick rate
