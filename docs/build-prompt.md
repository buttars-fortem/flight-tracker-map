# Flight Track Map Exercise: Prep Guide

Paste this whole document into Claude Code at the root of this repo. It builds the repo for the [Frontend Exercise: Flight Track Map](https://claude.ai/artifact/YZPDfMgypWqkSKPRmu86EB): a finished `backend/` and a bare `frontend/` starter, The design file is already in `ux/`.

## Progress

Update this checklist as you go: tick each item when it's done and committed. When every box is ticked, change the status line to **READY** and commit. Until then it stays NOT READY.

**Status: READY**

- [x] Repo root files (`.gitignore`, `LICENSE`, `.nvmrc`, `frontend/static/icons/.gitkeep`) — committed
- [x] `backend/` built — committed
- [x] `frontend/` starter built — committed
- [x] All nine Verify checks pass — fixes committed
- [x] Handoff note printed
- [x] Manual: classification icons exported into `frontend/static/icons/`
- [x] Manual: tagged `v1`

The first five are yours to tick. The two marked Manual are mine; leave them unticked and I'll do them.

## Overrides

These take precedence over anything in the spec below:

- This is a GitHub template repository. Candidates create a private repo from it with "Use this template", and all their code goes in `frontend/`.
- The candidate's plan goes in `PLAN.md` at the repo root, which ships with headings for what to cover. There is no `frontend/docs/plan/`.
- The root `README.md` is the candidate's README: it ships with "How to run" filled in and empty sections for the candidate's write-up. Running details beyond that live in `INSTRUCTIONS.md` and `backend/README.md`.
- The repo has a single `CLAUDE.md`, at the root, written for the candidate's agent. There is no `frontend/CLAUDE.md`. Maintainer notes are in `docs/maintaining.md`.
- shadcn-svelte uses the default Vega preset (neutral base color); version 1.8.2 has no Slate. Imports use `#lib`, since SvelteKit 3 has no `$lib`.
- Track ids are `TRK-01` … `TRK-50`, matching the design. Pin `@sveltejs/kit` to `^3.5.2`, and exclude `maplibre-gl` from Vite's dependency pre-bundling so its worker loads.
- The classification icons in `frontend/static/icons/` come from the design's `ClassGlyph` component.

## Task

Build the scaffolding for a frontend hiring exercise in this repo. Candidates will clone this repo, run the backend, copy the frontend starter into their own repo, and implement a UI against the backend from a design file. Build exactly what's specified below, nothing more: the backend is complete and off-limits to candidates, and the frontend is deliberately bare so the exercise starts at "connect to the stream."

Work in this order: repo root files, `backend/`, `frontend/`, then run every check under Verify and fix what fails. Commit after each of those four steps with a clear message, and tick the matching box in Progress above in the same commit. Don't ask me questions unless something below is contradictory; make the sensible call and note it in the commit message.

### Conventions

- Node 26.13.1. Put `.nvmrc` containing `26.13.1` at the root, in `backend/`, and in `frontend/`.
- pnpm for both packages; commit `pnpm-lock.yaml` in each. They are two independent packages, not a workspace.
- TypeScript in both. ESM. Prettier + ESLint in both, with a `lint` and `format` script.
- Minimal, self-documenting code. No comment noise, no placeholder TODOs, no dead code.
- Metric units everywhere: meters, meters per second.

### Repo root

- `README.md` — already present: how to run the repo. Don't modify it.
- `INSTRUCTIONS.md` — already present: the exercise. Don't modify it.
- `ux/` — already present with the design file. Don't modify it.
- `docs/build-prompt.md` — this file. Modify only the Progress checklist, after each committed step.
- `CLAUDE.md` — already present. Don't modify it.
- `.gitignore` — already present; add entries only if something new needs ignoring
- `LICENSE` — already present. Don't modify it.
- `frontend/static/icons/.gitkeep` — I will add `drone.svg`, `plane.svg`, `bird.svg`, `unknown.svg` exported from the design (monochrome, 24×24, so they can be SDF-tinted)

### backend/

A standalone Node app. `pnpm install && pnpm start` runs it on port 3000 (override with `PORT`). REST under `/api`, WebSocket at `/ws`, same port. Allow all CORS origins on `/api`.

**Files**: `src/server.ts` (http + ws wiring), `src/simulation.ts` (state + clock), `src/generator.ts` (tracks), `src/store.ts` (persistence), `src/types.ts`, `README.md`. Use Node's built-in `http` and the `ws` package; no web framework. Run with `tsx` (`pnpm start` = `tsx src/server.ts`); no build step. Scripts: `start`, `lint`, `format`, `check` (`tsc --noEmit`).

**Track generator** — `generate(count, seed)` returns `count` tracks from a seeded PRNG (mulberry32), so a given count always yields the same set.

- Center `40.347600, -111.758776`. Waypoints within 5 km of center; 4–10 per track; mix of path shapes: straight transit, orbit/loiter, zigzag, out-and-back. Vary lengths and distance from center so the set doesn't look uniform.
- `classification` cycles `drone`, `plane`, `bird`, `unknown`; `threat` cycles `threat`, `unknown`, `friendly` with a different period, so any count ≥ 4 has every value of both and the pairs vary.
- `altitude` (m AGL) 30–3,000 biased by class: bird 30–300, drone 50–500, plane 1,000–3,000, unknown anywhere. One value per track.
- `baseSpeed` (m/s) 5–150 biased the same way: bird 5–20, drone 10–40, plane 60–150, unknown anywhere.
- Precompute `lapLength` (haversine over waypoints, closing back to the first) and `lapDuration = lapLength / baseSpeed`.

**Simulation** — one module owning: `status` (`stopped` | `playing` | `paused`), `simTime` (seconds, 0–120, wraps), `speed` (0.5 | 1 | 2 | 4), `tickRate` (1 | 4 | 10 | 16), `trackCount` (1–50, default 24), `filters` (opaque JSON object, default `{}`), `tracks`.

- Tick loop: one `setInterval` at `1000 / tickRate` ms, re-created when `tickRate` changes. On each tick, if playing, `simTime += wallClockDeltaSeconds × speed`, wrap at 120 (use real elapsed time, not a fixed increment, so sim speed is independent of tick rate). Then broadcast a `tick`. Ticks are sent in every status so clients see state changes while paused or stopped.
- Live state per track from `simTime`: `lapProgress = (simTime mod lapDuration) / lapDuration`; position by interpolating along the closed waypoint polyline by distance; `heading` = bearing of the current segment in degrees, 0 = north, clockwise; `speed = baseSpeed`; `altitude` from the track.
- Start: `playing`, `simTime` 0, settings from disk or defaults, tracks generated from `trackCount` with seed 1.
- `stop`: `status = stopped`, `simTime = 0`. `pause`: `status = paused`. `play`: `status = playing` (from either).
- Track count change: reject with 409 unless `stopped`; otherwise set, regenerate tracks, broadcast a `snapshot`.

**REST** — JSON in and out. Validate every input; 400 `{ error }` on bad values; 404 for unknown routes.

| Endpoint | Body | Response |
| --- | --- | --- |
| `POST /api/simulation/play` · `/pause` · `/stop` | none | 200 `{ status }` |
| `PUT /api/simulation/time` | `{ time }` 0–120 | 200 `{ time }` |
| `PUT /api/simulation/speed` | `{ speed }` ∈ 0.5/1/2/4 | 200 `{ speed }` |
| `PUT /api/simulation/tick-rate` | `{ tickRate }` ∈ 1/4/10/16 | 200 `{ tickRate }` |
| `PUT /api/settings/track-count` | `{ trackCount }` 1–50 | 200 `{ trackCount }`, or 409 `{ error }` if not stopped |
| `PUT /api/settings/filters` | any JSON object | 200, echoes it |
| `GET /api/state` | — | 200, same shape as the snapshot |

**WebSocket** — path `/ws`. All messages are JSON with a `type`.

- On connect, send `{ type: "snapshot", status, simTime, speed, tickRate, trackCount, filters, tracks }` where `tracks` are full definitions: `id, classification, threat, waypoints: [{ lat, lon }], altitude, baseSpeed, lapDuration`.
- Each tick, broadcast `{ type: "tick", status, simTime, tracks: [{ id, lat, lon, altitude, speed, heading, progress }] }`. Serialize once per tick and send the same string to every client.
- After a track-count change, broadcast a fresh `snapshot`.
- Remove clients on `close` and `error`. No per-client timers.

**Persistence** — `data/settings.json` holds `speed`, `tickRate`, `trackCount`, `filters`. Write on change (debounce 250 ms), read on start, create the folder if missing. Never persist `status`, `simTime`, or `tracks`.

**README.md** — this is the contract candidates build against, so it must be complete and exact: prerequisites, install, run, port override; the simulation rules a client must know (three states, 120 s wrap, Stop resets to 0, ticks sent in every status, track count only while stopped, tick rate changeable any time); the REST table with bodies and status codes; the exact `snapshot` and `tick` message shapes with one real example of each; and a one-liner to watch ticks: `npx wscat -c ws://localhost:3000/ws`. On start, log the REST and WebSocket URLs.

### frontend/

A bare-bones client-only SvelteKit starter that candidates copy into their own repo. It must run against the backend out of the box and contain nothing that solves the exercise.

**Scaffold**

- Follow the shadcn-svelte SvelteKit installation guide exactly: https://www.shadcn-svelte.com/docs/installation/sveltekit. Fetch it and use its current commands rather than these from memory if they differ.
- Per that guide: `pnpm dlx sv create frontend --add tailwindcss` (TypeScript, minimal template; add `eslint` and `prettier` when `sv` offers them), then from `frontend/`: `pnpm dlx shadcn-svelte@latest init` (base color Slate, default `$lib` aliases), then `pnpm dlx shadcn-svelte@latest add button toggle toggle-group slider select card sheet badge separator`
- `pnpm add maplibre-gl`; import `maplibre-gl/dist/maplibre-gl.css` in `src/routes/+layout.svelte`
- Client-only: swap the adapter for `@sveltejs/adapter-static` with `fallback: 'index.html'`; `src/routes/+layout.ts` exports `ssr = false` and `prerender = false`
- `vite.config.ts` proxies to the backend so app code uses relative URLs:

```ts
server: {
  proxy: {
    '/api': 'http://localhost:3000',
    '/ws': { target: 'ws://localhost:3000', ws: true }
  }
}
```

**Contents**

- `src/routes/+page.svelte` — a full-viewport MapLibre map: center `[-111.758776, 40.347600]`, zoom 12, style `https://tiles.openfreemap.org/styles/liberty`, a `NavigationControl`, created in `onMount`, destroyed on unmount. Svelte 5 runes syntax only (`$state`, `$effect`, `onclick`); no stores, no `export let`, no `on:`.
- Over the map, a single shadcn `Card` (top-left, max ~420px wide) that is the only UI on the page. It is instructional, not a template:
  - Title: "Flight Track Map — exercise starter"
  - Body: "This is your starting point. The backend must be running on port 3000; `/api` and `/ws` are proxied from this dev server. Read the exercise instructions before you write any code, then write your plan in `docs/plan/` and commit it. Replace this card with your app."
  - A `Button` linking to the instructions, using `EXERCISE_URL` from `src/lib/config.ts` — a single exported constant set to `https://github.com/buttars-fortem/flight-tracker-map/blob/main/INSTRUCTIONS.md`.
  - A small line showing whether the backend is reachable: on mount, `fetch('/api/state')` once and render "Backend: connected" or "Backend: not reachable — start it on port 3000". This is the only fetch in the starter; it must not open a WebSocket or keep any timer.
- `src/lib/config.ts` — only `EXERCISE_URL`
- `CLAUDE.md` — already present at `frontend/CLAUDE.md` before you scaffold; keep it (move it aside during `sv create` if the scaffolder refuses a non-empty directory, then restore it). Don't modify it.
- `src/lib/` otherwise — only what shadcn-svelte generated (`components/ui`, `utils.ts`)
- `docs/plan/README.md` — exactly: "Put your implementation plan here. Commit it before your first feature commit, and keep it updated as you go."
- `README.md` — prerequisites, install, `pnpm dev`, "the backend must be running on port 3000," that `/api` and `/ws` are proxied so code should use relative paths, and a link to the exercise instructions (same URL as `EXERCISE_URL`)

**Leave out** — no `+page.server.ts`, no `+server.ts`, no `load` functions, no WebSocket client, no app state, no panels, no interpolation helpers, no example components beyond the map. If you're tempted to add a helper "to be nice," don't; that's the candidate's work.

### Verify

Run these and fix anything that fails before finishing.

1. `backend/`: `pnpm install && pnpm start` starts on 3000 with no errors
2. `npx wscat -c ws://localhost:3000/ws`: a `snapshot` arrives with 24 tracks, then `tick` messages at 4 Hz
3. `curl -X PUT localhost:3000/api/simulation/tick-rate -H 'content-type: application/json' -d '{"tickRate":16}'` → 200 and tick cadence changes
4. `curl -X PUT localhost:3000/api/settings/track-count -H 'content-type: application/json' -d '{"trackCount":50}'` while playing → 409; after `POST /api/simulation/stop` → 200 and a new `snapshot` with 50 tracks
5. Restart the backend: speed, tick rate, track count, filters come back from `data/settings.json`
6. Bad input (`{"speed": 3}`) → 400
7. `frontend/`: `pnpm install && pnpm dev` renders the map with controls; `curl localhost:5173/api/state` returns JSON through the proxy; `new WebSocket('ws://localhost:5173/ws')` in the browser console receives a snapshot
8. `pnpm lint` and `pnpm check` pass in both packages; `pnpm build` succeeds in `frontend/`
9. `git status` is clean, `node_modules` and `backend/data` are untracked

### Done when

All nine checks pass and the repo has four commits: root files, backend, frontend, verification fixes. Then print a handoff note for me listing anything you changed during verification, any decision the spec didn't cover, and these two remaining manual steps:

1. Export the four classification icons from the design into `frontend/static/icons/`
2. Tag `v1` before sending to candidates
