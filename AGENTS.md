# tabnew-ia

Minimal static website: a single page that shows a centered, large, uppercase list of names.

## Workflow

- Never commit or push directly to `main`. Every change goes through a branch and a pull request, even one-line fixes.
- Merge only after the `Tests`, `ESLint` and `Prettier` checks (`.github/workflows/lint.yml`) pass.

## Stack

- Next.js (App Router) + React + TypeScript
- The page is fully static; the only server code is API route handlers.

## Structure

- `app/layout.tsx` — root layout and `metadata`
- `app/page.tsx` — the name list (hardcoded `names` array)
- `app/globals.css` — all styling (dark background, centered flex, large bold uppercase text)
- `app/api/v1/status/route.ts` — `GET /api/v1/status` (date, time, database version and connections)
- `tests/` — Vitest tests that run against the production build
- `docker-compose.yml` — local Postgres 19 container (credentials in `.env.development`)

Keep it this small. Do not add components, libraries, or extra pages unless asked.

## Tests

- Every route must have an E2E test that accesses the server and the real database.

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build (must pass)
- `npm start` — serve the production build
- `npm test` — build, start the production server, run Vitest against it (needs `npm run db:up`), then stop the server
- `npm run lint` — run ESLint (`eslint.config.mjs`)
- `npm run format` — format files with Prettier (`.prettierrc`)
- `npm run format:check` — verify formatting without writing
- `npm run db:up` — start the local Postgres 19 container
- `npm run db:down` — stop it (add `-v` after `down` to delete the data volume)

## Local database

`docker-compose.yml` runs `postgres:19.0` on `127.0.0.1:5432`. Credentials and
`DATABASE_URL` live in `.env.development`, which is committed because it only
holds throwaway local values. Data persists in the `postgres-data` volume.
