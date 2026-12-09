# Flight Track Map exercise

You're helping a candidate build the frontend for a hiring exercise. The repo has three parts: `backend/` (a finished server, don't modify it), `frontend/` (a bare SvelteKit starter, where all the work goes), and `ux/flight-track-map.pen` (the design).

## Read first

- `INSTRUCTIONS.md` — the exercise: what to build, which design states are required, what to avoid. Read all of it before writing code.
- `backend/README.md` — the backend contract: REST endpoints and the exact `snapshot` and `tick` messages. When the design and this file disagree, this file wins.
- The design, through the `pencil` MCP. Its Foundations page holds the reusable components; its Screens page shows one page in 45 numbered states.

## Approach

- All code goes in `frontend/`. Never modify `backend/`.
- Ignore the root `docs/` folder; it's for the exercise's maintainers.
- The plan lives in `PLAN.md` at the repo root. The candidate may write it or ask you to; if you write it, use its headings. Either way, keep it in step with the work as plans and design decisions change, adding to what the candidate wrote rather than rewriting it.
- At the end, fill in the empty sections of the root `README.md` as the candidate's write-up (see "Deliver" in `INSTRUCTIONS.md`). Keep "How to run", and update it only if the setup changes.
- Build screens 01–25 of the design; leave 26–45 (bonus), and the controls that belong to them, until asked.
- Components first: build the Foundations components the required screens use in `frontend/src/lib/components/`, on top of shadcn-svelte, then compose the panels in `frontend/src/lib/components/panels/`. Small components take plain props; panels read app state and call its actions.
- One app state in a `.svelte.ts` module; the server is the source of truth and the client never runs its own clock.

## Frontend stack

- SvelteKit 3: import from `src/lib` with `#lib/...` (for example `#lib/utils.js`). Don't use `$lib`; it fails to build.
- `@sveltejs/adapter-static`; `ssr = false` in `src/routes/+layout.ts`. Everything runs in the browser. No `+page.server.ts`, no `+server.ts`, no `load` functions.
- Svelte 5 runes only: `$state`, `$derived`, `$effect`, `$props`, `$bindable`. Event handlers are attributes (`onclick`), not `on:click`. Children are snippets with `{@render}`, not slots. No `export let`. No Svelte stores. Shared reactive state lives in `.svelte.ts` modules.
- Tailwind CSS. shadcn-svelte components live in `src/lib/components/ui/`; add more with `pnpm dlx shadcn-svelte@latest add <name>` (run in `frontend/`) rather than hand-writing them.
- `maplibre-gl`; its CSS is imported in the root layout. MapLibre coordinates are `[lng, lat]`.
- TypeScript, Prettier, ESLint. Node 26.13.1 (`.nvmrc`). pnpm.

## Backend

- Must be running on port 3000. Vite proxies `/api` and `/ws` to it, so use relative URLs: `fetch('/api/...')`, `` new WebSocket(`ws://${location.host}/ws`) ``. Never hardcode `localhost:3000`.
- WebSocket messages are JSON with a `type` of `snapshot` or `tick`. REST is for sending commands.
- Units are metric: meters, meters per second. Heading is degrees, 0 = north, clockwise.

## Commands

- Backend: `cd backend && pnpm install && pnpm start`
- Frontend: `cd frontend && pnpm install && pnpm dev`
- In `frontend/`: `pnpm check` (svelte-check), `pnpm lint`, `pnpm format`
