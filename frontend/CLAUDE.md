# Flight Track Map — frontend

Client-only SvelteKit app. It renders a MapLibre map and talks to a separate backend over REST and a WebSocket. The exercise instructions and the backend contract are in the exercise repo this starter came from (`INSTRUCTIONS.md` and `backend/README.md` there).

## Stack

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
