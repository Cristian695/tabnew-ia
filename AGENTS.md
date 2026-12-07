# tabnew-ia

Minimal static website: a single page that shows a centered, large, uppercase list of names.

## Workflow

- Never commit or push directly to `main`. Every change goes through a branch and a pull request, even one-line fixes.
- Merge only after the `Tests`, `ESLint` and `Prettier` checks (`.github/workflows/lint.yml`) pass.

## Stack

- Next.js (App Router) + React + TypeScript
- No client components, no data fetching, no backend. The page is fully static.

## Structure

- `app/layout.tsx` — root layout and `metadata`
- `app/page.tsx` — the name list (hardcoded `names` array)
- `app/globals.css` — all styling (dark background, centered flex, large bold uppercase text)
- `tests/` — Vitest tests that run against the production build

Keep it this small. Do not add components, libraries, or extra pages unless asked.

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build (must pass)
- `npm start` — serve the production build
- `npm test` — build, start the production server, run Vitest against it, then stop the server
- `npm run lint` — run ESLint (`eslint.config.mjs`)
- `npm run format` — format files with Prettier (`.prettierrc`)
- `npm run format:check` — verify formatting without writing
