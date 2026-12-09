# Flight Track Map — frontend

Client-only SvelteKit app. It renders a MapLibre map and talks to a separate backend over REST and a WebSocket.

## Read first

- `docs/INSTRUCTIONS.md` — the exercise: what to build, which design states are required, what to avoid. Read all of it before writing code.
- `docs/backend.md` — the backend contract: REST endpoints and the exact `snapshot` and `tick` messages. When the design and this file disagree, this file wins.
- The design, `flight-track-map.pen`, through the `pencil` MCP. Its Foundations page holds the reusable components; its Screens page shows one page in 45 numbered states.

If either doc is missing, ask for it; they come from the exercise repo (`INSTRUCTIONS.md` and `backend/README.md`).

## Approach

- Build only the required states (listed in `docs/INSTRUCTIONS.md`); leave optional and bonus states, and the controls that belong to them, until asked.
- Components first: build the Foundations components the required states use in `src/lib/components/`, on top of shadcn-svelte, then compose the panels in `src/lib/components/panels/`. Small components take plain props; panels read app state and call its actions.
- One app state in a `.svelte.ts` module; the server is the source of truth and the client never runs its own clock.

## Stack

- SvelteKit 3: import from `src/lib` with `#lib/...` (for example `#lib/utils.js`). `$lib` no longer exists and fails to build.
- SvelteKit with `@sveltejs/adapter-static`; `ssr = false` in `src/routes/+layout.ts`. Everything runs in the browser. No `+page.server.ts`, no `+server.ts`, no `load` functions.
- Svelte 5 runes only: `$state`, `$derived`, `$effect`, `$props`, `$bindable`. Event handlers are attributes (`onclick`), not `on:click`. Children are snippets with `{@render}`, not slots. No `export let`. No Svelte stores. Shared reactive state lives in `.svelte.ts` modules.
- Tailwind CSS. shadcn-svelte components live in `src/lib/components/ui/`; add more with `pnpm dlx shadcn-svelte@latest add <name>` rather than hand-writing them.
- `maplibre-gl`; its CSS is imported in the root layout. MapLibre coordinates are `[lng, lat]`.
- TypeScript, Prettier, ESLint. Node 26.13.1 (`.nvmrc`). pnpm.

## Backend

- Must be running on port 3000. Vite proxies `/api` and `/ws` to it, so use relative URLs: `fetch('/api/...')`, `new WebSocket(\`ws://${location.host}/ws\`)`. Never hardcode `localhost:3000`.
- WebSocket messages are JSON with a `type` of `snapshot` or `tick`. REST is for sending commands.
- Units are metric: meters, meters per second. Heading is degrees, 0 = north, clockwise.

## Commands

- `pnpm dev` — dev server
- `pnpm check` — svelte-check
- `pnpm lint` / `pnpm format`
