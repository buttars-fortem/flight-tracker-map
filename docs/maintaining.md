# Maintaining the exercise

Notes for whoever maintains this repo. Candidates don't need this file; `CLAUDE.md` is written for them.

This is a hiring exercise for frontend candidates. Candidates create a private repo from this template (it is a GitHub template repository), run `backend/`, and build the design in `ux/flight-track-map.pen` inside `frontend/`, against the backend's WebSocket stream. `INSTRUCTIONS.md` is what they read; `README.md` and `PLAN.md` are templates they complete.

## Layout

- `INSTRUCTIONS.md` — the exercise. Edit only when the exercise itself changes.
- `README.md` — the candidate's README: ships with "How to run" filled in and empty sections Claude completes at the end.
- `CLAUDE.md` — context for the candidate's Claude Code (or other agent). Keep it in step with `INSTRUCTIONS.md`.
- `PLAN.md` — an empty plan template, with headings, for candidates to fill in.
- `backend/` — complete Node app: simulation, REST, WebSocket. Built from `docs/build-prompt.md`.
- `frontend/` — bare client-only SvelteKit starter. Built from `docs/build-prompt.md`.
- `ux/flight-track-map.pen` — the design. Open with pen.dev; read with the `pencil` MCP.
- `docs/build-prompt.md` — the spec that built `backend/` and `frontend/`, with a progress checklist at the top.
- `docs/design-plan.md` — the plan the design file was built from, with as-built deviations.
- `docs/images/` — screenshots used in `INSTRUCTIONS.md`.

## Rules

- Keep **Template repository** ticked in the repo's Settings → General; candidates' setup depends on it. Changes you push reach only copies made afterward.
- `frontend/` must contain nothing that solves the exercise: no WebSocket client, no app state, no panels, no interpolation helpers, no example components beyond the empty map and the instructional card. If a change would make the exercise easier, it doesn't belong in the starter.
- `backend/` is the contract. Any change to its REST or WebSocket behavior must be mirrored in `backend/README.md` and in the "The backend" section of `INSTRUCTIONS.md`.
- Design changes happen in pen.dev, not by editing `ux/` from a script.
- Node 26.13.1, pnpm, TypeScript, Svelte 5 runes only. Prettier + ESLint in both packages.
- Before tagging a new version, run every check under "Verify" in `docs/build-prompt.md`, then move the `v1` tag to the new commit.

## Commands

- Backend: `cd backend && pnpm install && pnpm start` (port 3000)
- Frontend: `cd frontend && pnpm install && pnpm dev` (port 5173, proxies `/api` and `/ws` to 3000)
- Watch the stream: `npx wscat -c ws://localhost:3000/ws`
