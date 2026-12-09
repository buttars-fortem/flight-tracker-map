# Flight Track Map — frontend starter

A client-only SvelteKit starter for the Flight Track Map exercise: Tailwind, shadcn-svelte, MapLibre, a proxy to the backend, and a page with an empty map. Read [INSTRUCTIONS.md](../INSTRUCTIONS.md) before you write any code.

## Prerequisites

- Node 26.13.1 (`nvm use` reads `.nvmrc`)
- pnpm (npm or yarn work too; delete `pnpm-lock.yaml` first if you switch)
- The backend, running on port 3000: `cd ../backend && pnpm install && pnpm start`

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

Import from `src/lib` with `#lib/...` (for example `#lib/components/ui/button/index.js`). This is SvelteKit 3, which has no `$lib` alias.

The four classification icons are in `static/icons/` and served at `/icons/<classification>.svg`.

## Your plan and README

Write your plan in [`PLAN.md`](../PLAN.md) at the repo root, or have Claude write it, and commit it before your first feature commit. When you deliver, have Claude replace this README with yours; [INSTRUCTIONS.md](../INSTRUCTIONS.md#deliver) says what it should cover.
