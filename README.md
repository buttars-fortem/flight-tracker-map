# Flight Track Map

**Candidates: start with [INSTRUCTIONS.md](INSTRUCTIONS.md).** This README becomes yours: keep "How to run", and have Claude fill in the other sections at the end.

## How to run

Requires Node 26.13.1 (`nvm use` reads `.nvmrc`) and pnpm.

```sh
# terminal 1
cd backend && pnpm install && pnpm start

# terminal 2
cd frontend && pnpm install && pnpm dev
```

Open the URL Vite prints (normally `http://localhost:5173`). The backend must be on port 3000; the frontend proxies `/api` and `/ws` to it. On a fresh copy you'll see a map with zoom and compass controls, and a card that says whether the backend is reachable.

## Tool and model

## Decisions and trade-offs

## How I worked with Claude
