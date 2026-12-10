# Architecture

Hayde is a monorepo with three parts:

| Path              | What                                                                                                       | Runtime                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `apps/web`        | React PWA (the product UI)                                                                                 | Browser                             |
| `packages/domain` | Pure TypeScript business rules: exercise catalog, injury-safety engine, planner, progression, stats, tiers | Browser **and** Deno Edge Functions |
| `supabase`        | Postgres schema + RLS, Edge Functions, pgTAP tests                                                         | Supabase (managed)                  |

## Frontend layers (`apps/web/src`)

```
app → features → modules → design / shared → domain
```

| Layer              | Purpose                                                                                                         | May import                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `app/`             | Wiring only: router, providers, layouts                                                                         | everything below                                                              |
| `features/<name>/` | One business capability (auth, onboarding, plan, workout, progress, library, billing, notifications, settings…) | modules, design, shared, domain, other features **via their `index.ts` only** |
| `modules/<name>/`  | Rich shared domain modules (the 3D `exercise-player`)                                                           | design, shared, domain                                                        |
| `design/`          | Design + motion system. Presentational only: never fetches data                                                 | shared/utils                                                                  |
| `shared/`          | Cross-cutting, non-visual: data access, hooks, utils, config                                                    | domain                                                                        |
| `packages/domain`  | Pure TS — no React, no Supabase, no Deno APIs                                                                   | —                                                                             |

These rules are **enforced by ESLint** (`eslint-plugin-boundaries` + `no-restricted-imports`).
Deep imports into another feature (`@features/plan/components/...`) fail lint.

### Inside a feature

```
features/<feature>/
├─ pages/        route components (default export, lazy-loaded via index.ts)
├─ components/   feature UI — one folder per component
├─ hooks/        feature hooks
├─ api/          <feature>.api.ts (data access) · <feature>.queries.ts (TanStack Query hooks)
├─ model/        zod schemas, types, constants
├─ utils/        pure helpers used by several files in the feature (+ tests)
└─ index.ts      PUBLIC API — the only file other layers import
```

### Component folders (parent → children)

```
WorkoutSession/
├─ WorkoutSession.tsx          one exported component per file
├─ WorkoutSession.test.tsx     colocated test
├─ useWorkoutSession.ts        hook used only by this component
├─ workoutSession.utils.ts     helpers used only by this component
├─ components/                 children used only by this parent
│  └─ SetRow/ (SetRow.tsx, index.ts)
└─ index.ts                    re-exports the public API
```

**Promotion ladder** — code lives next to its only consumer and moves _up_ only when a second
consumer appears: component folder → feature `components/` → `design/` (visual) or `shared/`
(non-visual) or `modules/` (rich domain module). Never sideways into another feature.
Max two levels of nested `components/`; ~250 lines per file.

**Data flow** — components never call Supabase. `api/*.api.ts` → `*.queries.ts` → components.
`shared/api/backend` defines one `Backend` contract with two implementations:
`supabaseBackend` (production) and `demoBackend` (in-browser, for previews and E2E tests).

### Naming

- Components & their folders: `PascalCase`. Hooks: `useThing.ts`. Utils: `camelCase.ts`.
- Feature/module folders: `kebab-case`.
- Role suffixes: `.api.ts`, `.queries.ts`, `.schema.ts`, `.types.ts`, `.constants.ts`, `.utils.ts`,
  `.variants.ts`, `.anim.ts`, `.test.ts(x)`, `.spec.ts` (e2e).
- Imports are grouped: packages → internal layers (`@app @features @modules @design @shared @hayde`) → relative.

## Backend (`supabase/`)

- `migrations/YYYYMMDDHHMMSS_<verb>_<subject>.sql` — one concern each; RLS policies live next to their table. Never edit an applied migration.
- `functions/<name>/` — every function has the same layers:
  `index.ts` (entry) → `handler.ts` (HTTP: parse, auth, respond) → `service.ts` (business logic, no HTTP/SQL)
  → `repository.ts` (data access). Services take dependencies as parameters so they're unit-testable.
- `functions/_shared/` — cross-function code (HTTP wrapper, auth, CORS, rate limit, AI client, logging, env).
- User-scoped DB client by default (RLS applies). The service-role client is only used by cron, webhook and account-deletion functions.
