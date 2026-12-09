# Flight Track Map exercise repo

This is a hiring exercise for frontend candidates. Candidates clone it, run `backend/`, copy `frontend/` into their own repo, and implement the design in `ux/flight-track-map.pen` against the backend's WebSocket stream. `INSTRUCTIONS.md` is what they read; `README.md` is how to run things.

## Layout

- `INSTRUCTIONS.md` — the exercise. Edit only when the exercise itself changes.
- `README.md` — how to run the backend and the whole system.
- `backend/` — complete Node app: simulation, REST, WebSocket. Built from `docs/build-prompt.md`.
- `frontend/` — bare client-only SvelteKit starter. Built from `docs/build-prompt.md`.
- `ux/flight-track-map.pen` — the design. Open with pen.dev; read with the `pencil` MCP.
- `docs/build-prompt.md` — the spec that builds `backend/` and `frontend/`, with a progress checklist at the top. Its status line says whether the repo is ready to send.
- `docs/design-plan.md` — the plan the design file was built from, with as-built deviations.

## Rules

- `frontend/` must contain nothing that solves the exercise: no WebSocket client, no app state, no panels, no interpolation helpers, no example components beyond the empty map and the instructional card. If a change would make the exercise easier, it doesn't belong in the starter.
- `backend/` is the contract. Any change to its REST or WebSocket behavior must be mirrored in `backend/README.md` and in the "The backend" section of `INSTRUCTIONS.md`.
- Don't modify `ux/` from here. Design changes happen in pen.dev.
- Node 26.13.1, pnpm, TypeScript, Svelte 5 runes only. Prettier + ESLint in both packages.
- Before tagging a new version, run every check under "Verify" in `docs/build-prompt.md`.

## Commands

- Backend: `cd backend && pnpm install && pnpm start` (port 3000)
- Frontend: `cd frontend && pnpm install && pnpm dev` (port 5173, proxies `/api` and `/ws` to 3000)
- Watch the stream: `npx wscat -c ws://localhost:3000/ws`
