# Flight Track Map — frontend starter

A client-only SvelteKit starter for the [Flight Track Map exercise](https://github.com/buttars-fortem/flight-tracker-map/blob/main/INSTRUCTIONS.md): Tailwind, shadcn-svelte, MapLibre, a proxy to the backend, and a page with an empty map. Read the instructions before you write any code.

## Prerequisites

- Node 26.13.1 (`nvm use` reads `.nvmrc`)
- pnpm (npm or yarn work too; delete `pnpm-lock.yaml` first if you switch)
- The exercise backend, running on port 3000

## Run

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints (normally `http://localhost:5173`).

The backend must be running on port 3000. The dev server proxies `/api` and `/ws` to it, so use relative paths in your code — `fetch('/api/state')`, ``new WebSocket(`ws://${location.host}/ws`)`` — and never hardcode `localhost:3000`.

## Scripts

- `pnpm dev` — dev server
- `pnpm build` — static build into `build/`
- `pnpm check` — svelte-check
- `pnpm lint` / `pnpm format` — Prettier and ESLint

## Adding components

shadcn-svelte components live in `src/lib/components/ui/`. Add more with `pnpm dlx shadcn-svelte@latest add <name>`.

## Your plan

Put your plan in `docs/plan/` and commit it before your first feature commit.
