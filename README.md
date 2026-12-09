# Flight Track Map — frontend exercise

A take-home exercise for frontend candidates. You get a running backend that simulates flight tracks and streams them over a WebSocket, a pen.dev design, and a bare SvelteKit starter. You build the frontend.

**Candidates: read [INSTRUCTIONS.md](INSTRUCTIONS.md) first.** Everything below is about running what's here.

## What's in this repo

| Path | What it is | Who touches it |
| --- | --- | --- |
| `INSTRUCTIONS.md` | The exercise: what to build, how we evaluate it, how to deliver | Candidates read it |
| `backend/` | Standalone Node app: simulation, REST API, WebSocket stream. Complete. | Nobody modifies it |
| `frontend/` | Bare client-only SvelteKit starter: Tailwind, shadcn-svelte, MapLibre, proxy to the backend, an empty map | Candidates copy it into their own repo and build from it |
| `ux/flight-track-map.pen` | The design, in pen.dev format | Candidates implement it (and may improve it) |
| `docs/build-prompt.md` | The Claude Code prompt that built `backend/` and `frontend/`, with a progress checklist | Maintainers |
| `docs/design-plan.md` | The plan the design file was built from, with as-built notes | Maintainers |
| `CLAUDE.md`, `frontend/CLAUDE.md` | Context for Claude Code: repo rules here, stack facts in the starter | Both |

## Prerequisites

- Node 26.13.1 — `nvm use` picks it up from `.nvmrc` in each package
- A package manager: pnpm is what the repo ships with; npm or yarn work too (delete `pnpm-lock.yaml` first if you switch)
- The [pen.dev desktop app](https://www.pen.dev/downloads) to open the design (the free plan is enough)
- Claude Code, with the Pencil MCP (`pencil`) connected so it can read the design — see INSTRUCTIONS.md

## Find your way around the design

The design has two pages, and pen.dev opens on **Screens**. Click the page name at the bottom left of the window to switch to **Foundations**:

![Clicking the page name at the bottom left opens the page list: Foundations and Screens](docs/images/pen-pages-menu.png)

- **Foundations** — the design tokens and the reusable components. Build these first.
- **Screens** — one page shown in 45 numbered states. Only some are required; [INSTRUCTIONS.md](INSTRUCTIONS.md#the-design) says which.

## Run the backend

```sh
cd backend
pnpm install
pnpm start
```

Listens on `http://localhost:3000`. REST under `/api`, WebSocket at `/ws`. Override the port with `PORT=3001 pnpm start`, but the frontend's dev proxy expects 3000, so leave it unless you also change `frontend/vite.config.ts`. The full API and message contract is in [`backend/README.md`](backend/README.md).

Speed, tick rate, track count and saved filters persist in `backend/data/settings.json` across restarts. Delete that file and restart to reset to the defaults (1×, 4 Hz, 24 tracks, no filters).

Quick check that it's alive:

```sh
npx wscat -c ws://localhost:3000/ws
```

You should see a `snapshot` message, then `tick` messages at the configured tick rate (four a second by default).

## Run the whole system

Two terminals:

```sh
# terminal 1
cd backend && pnpm install && pnpm start

# terminal 2
cd frontend && pnpm install && pnpm dev
```

Open the URL Vite prints (normally `http://localhost:5173`). You'll see a map centered on the exercise area, zoom and compass controls, and a card that says whether the backend is reachable. That card and the empty map are the whole starter — the rest is the exercise.

The frontend dev server proxies `/api` and `/ws` to the backend, so frontend code uses relative URLs and never needs to know the backend's port.

## Your starting point

When you begin the exercise you have:

- A backend that is already running the simulation and will stream to you the moment you connect
- A starter that already builds, runs, renders a map, and reaches the backend — scaffolding is done
- A design to implement, readable by Claude Code through the Pencil MCP
- A `docs/plan/` folder in the starter, holding only a README, which is where your plan goes before your first feature commit
- The four classification icons from the design in `frontend/static/icons/`

Copy the contents of `frontend/`, dotfiles included, into your own repo and start there. Also copy `INSTRUCTIONS.md` to `docs/INSTRUCTIONS.md` and `backend/README.md` to `docs/backend.md` in your repo, so Claude Code has the exercise and the backend contract in front of it. Don't fork this repo.

## Maintainers: rebuilding

`docs/build-prompt.md` is the spec that built `backend/` and `frontend/`. Its checklist says whether the repo is ready to send to candidates, and its Verify section lists the checks to run before tagging a new version.

## License

Proprietary. Candidates may clone it, copy `frontend/` into their own private repo, and share that repo privately with Fortem for review — nothing else. See [LICENSE](LICENSE).
