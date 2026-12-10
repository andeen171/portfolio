# Anderson Lopes · Portfolio

My personal site, live at [anderson-lopes.dev.br](https://anderson-lopes.dev.br/). It is in English and Brazilian Portuguese, and every piece of content (profile, experience, projects, skills) comes from Sanity, edited in the Studio at `/studio`.

## Stack

- **Next.js 16** (App Router, React 19, Server Components), deployed on Vercel
- **Sanity v5** for content, with the Studio embedded in the app and `sanity-plugin-internationalized-array` for the two languages
- **next-intl** for routing and UI strings (`en-US` by default, `pt-BR` under `/pt-BR`)
- **Tailwind CSS 4** with the Catppuccin palette
- **Biome** for linting and formatting, **TypeScript** in strict mode

## Running it locally

You need Node 20.9 or newer and Corepack (it ships with Node) for Yarn 4.

```bash
corepack enable
yarn install
cp .env.example .env   # then fill in the values below
yarn dev
```

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | The Sanity project id |
| `NEXT_PUBLIC_SANITY_DATASET` | The dataset, usually `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | A date such as `2025-09-01` |

Set `SKIP_ENV_VALIDATION=1` to skip the check in `src/env.mjs`.

## Scripts

| Command | What it does |
| --- | --- |
| `yarn dev` | Development server with Turbopack |
| `yarn build` / `yarn start` | Production build and server |
| `yarn lint` | Biome lint and format, fixing what it can |
| `yarn typecheck` | Generates Next's route types, then runs `tsc --noEmit` |
| `yarn typegen` | Extracts the Sanity schema and regenerates `src/sanity/types.ts` |

Run `yarn typegen` after changing a schema in `src/sanity/schemaTypes` or a query in `src/sanity/queries.ts`, since the types are keyed by the query text.

## Layout

- `src/app/(localized)/[locale]`: the pages (home, experiences, projects, skills)
- `src/app/studio`: the embedded Sanity Studio
- `src/components`: UI, grouped by section
- `src/sanity`: schema, GROQ queries, generated types and the client
- `messages`: UI strings for each language

## Checks

GitHub Actions runs `biome ci` and `yarn typecheck` on every pull request, and Vercel builds a preview for each branch.
