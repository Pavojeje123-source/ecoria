# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # dev server on http://localhost:3000 (Turbopack)
npm run build   # production build
npm run start   # serve the production build
npm run lint    # bare `eslint` — no path args, relies on the flat config's own ignores
npm run typecheck  # tsc --noEmit
npm test        # vitest run — 75 domain tests
npm run test:watch
```

Tests are Vitest, config in `vitest.config.mts` (**`.mts`, not `.ts`**: the package has no `"type": "module"`, so a `.ts` config loads as CJS, `import.meta.url` goes undefined and the `@` alias silently breaks). Specs live in `tests/` and cover `src/lib/demo/` only — pure functions, no DOM, no component tests. Single file: `npx vitest run tests/rules.test.ts`. There is no CI config.

## Read the installed Next.js docs before writing code

See `AGENTS.md` (auto-generated and re-added by `next dev`): this is Next.js **16.5.0** with React **19.3.1**, and its APIs differ from older training data. The authoritative docs for the installed version ship inside the package:

- `node_modules/next/dist/docs/index.md` and `llms.txt` — entry points
- `node_modules/next/dist/docs/app/api-reference/` — config, directives, file conventions, functions
- `node_modules/next/dist/docs/app/guides/` — upgrade and migration guides

Read the relevant page there rather than recalling Next.js conventions.

## Architecture

ECORIA: a site about organic-waste separation in Tarija, Bolivia, plus a frontend-only traceability prototype. Two static routes — `/` (marketing) and `/demo` (Pasaporte ECORIA). `@/*` maps to `./src/*`.

- [src/app/](src/app/) — route files only: layout (fonts, metadata, header/footer), `page.tsx` (section composition), `demo/page.tsx`, `icon.svg`, `opengraph-image.tsx`, `robots.ts`, `sitemap.ts`, `globals.css`.
- [src/components/sections/](src/components/sections/) — one component per homepage section, composed in order by [page.tsx](src/app/page.tsx).
- [src/components/demo/](src/components/demo/) — the prototype's UI (three role panels, passport timeline, traceability balance).
- [src/lib/demo/](src/lib/demo/) — the prototype's domain: types, pure reducer, integrity rules, seeded data, aggregation. **All UI reads rules from here; never re-derive stage logic in a component.**
- [src/components/visuals/](src/components/visuals/) — hand-written SVG illustrations and the icon set. There is no icon library; do not add one.
- [src/content/navigation.ts](src/content/navigation.ts) — the single source of nav links. Section links are **route-absolute** (`/#problema`, not `#problema`) so they work from `/demo` too; `sectionId` is kept separately because the header observes those elements.
- [src/lib/site.ts](src/lib/site.ts) — public site constants; `siteUrl` resolves from env, never hardcoded.

[SECURITY.md](SECURITY.md) is the project's security contract — read it before touching `next.config.ts` headers, env vars, or anything Supabase. [docs/validacion-pasaporte.md](docs/validacion-pasaporte.md) is the field script for testing the prototype with people.

### Pasaporte ECORIA prototype

Frontend only, by design: a `useReducer` in [DemoContext.tsx](src/components/demo/DemoContext.tsx), nothing persisted anywhere. Five stages — generado → separado → entregado → recibido → aprovechado.

Three invariants carry the whole idea. Breaking any of them makes the prototype dishonest:

1. **`registrado` ≠ `confirmado`.** Self-declared versus verified by a counterparty. Never render them as equivalent.
2. **`aprovechado` needs explicit receiver confirmation plus a recorded destination.** Enforced by `missingRequirementsForValorization` in [rules.ts](src/lib/demo/rules.ts). Registering a destination does not advance the stage.
3. **Quantities only sum within one unit + measurement kind.** `groupQuantities` in [balance.ts](src/lib/demo/balance.ts) never adds kg to bolsas, or estimates to weighings. Stage tallies count batches, not amounts, and are never added together.

The reducer is pure: timestamps arrive in the action (`createTimestamp()` called from the handler), never created inside it. Seeded timestamps are **fixed pre-formatted strings** — no `Date` or `Intl` during render, so server and client HTML match. Keep it that way.

Four things about this setup are easy to get wrong:

**Cache Components are on.** [next.config.ts](next.config.ts) sets `cacheComponents: true` and `partialPrefetching: true`. Consequences: data fetching is **dynamic by default** and you opt into caching per page/component/function with the `use cache` directive (plus `cacheLife` / `cacheTag`). The `runtime` route segment config is unsupported — never add `export const runtime`, including `'nodejs'`. Links prefetch only the static part of a route unless given `prefetch={true}`. Reference: `node_modules/next/dist/docs/app/api-reference/config/next-config-js/cacheComponents.md` and `directives/use-cache.md`.

**Tailwind v4 runs through a Turbopack CSS loader, not PostCSS.** `next.config.ts` routes `*.css` through `@tailwindcss/turbopack`; there is deliberately no `postcss.config.*`. Tailwind is configured in CSS — `@import "tailwindcss"` and the `@theme inline` block in `globals.css` — with no `tailwind.config.js`. Add design tokens as CSS custom properties in `globals.css`, not in a JS config.

**Design tokens live in CSS.** The ECORIA palette, fonts and keyframes are declared in the `@theme inline` block of [globals.css](src/app/globals.css); each `--color-*` generates its utilities (`bg-forest`, `text-sage`, `border-amber/12`…). Add colors there, never inline hex in components except inside SVG `<defs>` gradients.

**Next 16 injects global route prop types.** The root layout is typed `LayoutProps<"/">` — a generated global, not an import. Page/layout/route prop types come from `.next/types`, so they only exist after a `dev` or `build` run; regenerate rather than hand-rolling prop interfaces.

## Supabase

[src/lib/supabase/](src/lib/supabase/) holds a browser client and a server client built on `@supabase/ssr`, plus `env.ts` which validates the public config. **They have no consumers yet** — both routes are static and read no data, and the prototype deliberately imports nothing from here. Use them rather than calling `createClient` directly, so the client/server split stays intact.

`supabase/migrations/` holds four migrations — schema, RLS, lifecycle functions, derived views — that are **written and never applied**. No Docker, Supabase CLI or `psql` in the dev environment used, so the RLS policies are unproven. Don't describe them as working. [docs/database.md](docs/database.md) documents the model and says exactly what was and was not verified.

**Never apply them to the remote project without explicit authorization from the user.**

The model's load-bearing choices, so you don't undo them by accident:

- **No `status` column anywhere.** Stage is derived from `lot_events` by the `public.lot_state` view. Adding a stored status would let a client write a state.
- **`lot_events` is append-only** and `waste_lots` immutable: no `UPDATE`/`DELETE` grants, plus `ecoria.reject_mutation()` triggers.
- **`authenticated` has zero write grants** on `waste_lots`, `lot_events`, `lot_assignments`. The only writes are the 11 `SECURITY DEFINER` functions in `public`. If you need a new write, add a function — do not add a policy.
- **Authorization predicates live in schema `ecoria`**, which `config.toml` deliberately keeps out of `schemas`, so PostgREST cannot reach them. They are `SECURITY DEFINER` to break RLS recursion on `profiles`, not for convenience.
- **The role is never read from `raw_user_meta_data`** — that is client-writable. Three independent layers guard it: column-level grant, RLS policy, `ecoria.guard_profile_role()` trigger.
- Declared and received quantities are separate records; received lives in its event so it can never overwrite declared.

Session refresh needs a `proxy.ts` (Next 16's renamed `middleware.ts`); there is none yet.

The integrity rules in `src/lib/demo/rules.ts` run in the browser, where they are UX, not authorization. The migrations re-impose them in PostgreSQL. SECURITY.md §2 and §6 spell out the rest.

Env vars live in `.env.local`, which is gitignored (`.env*`, with a single `!.env.example` exception) and must stay that way:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the new publishable-key naming, not the legacy `ANON_KEY`

## Deployment

Linked to a Vercel project named `ecoria` (`.vercel/`, gitignored). Any new env var must be added in the Vercel project settings as well as `.env.local`.
