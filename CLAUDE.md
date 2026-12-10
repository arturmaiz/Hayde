# Hayde — AI-powered, injury-aware training

Web app (PWA) that builds personalized workout plans from a user's goals and health status
(injuries), adapts them over time, demonstrates every exercise in 3D, tracks progress, and has
free + premium tiers. React frontend, Supabase backend (no servers to manage).

## Layout

- `apps/web` — React 19 + Vite + Tailwind v4 + Motion PWA
- `packages/domain` — pure TS rules shared by web + Edge Functions (catalog, safety, planner, progression)
- `supabase` — migrations + RLS, Edge Functions (Deno), pgTAP tests
- `docs/` — ARCHITECTURE.md (layers, folder rules), SETUP.md, SECURITY.md, DESIGN.md

**Read `docs/ARCHITECTURE.md` before adding files.** Layer boundaries are enforced by ESLint:
`app → features → modules → design/shared → domain`; cross-feature imports only via `index.ts`;
components never call Supabase directly (go through `features/*/api`).

## Commands

```bash
npm install
npm run dev            # web app (demo backend unless Supabase env is set)
npm run check          # lint + typecheck + unit tests
npm run test:e2e       # Playwright (demo mode)
npm run build
```

## Key rules

- Every plan (AI or rules) must pass `validatePlan` and only use exercises from `filterAllowedExercises`.
- Injury rule: exercise blocked when `jointLoad[region] + severity > 3` (`packages/domain/src/safety`).
- Never use `dangerouslySetInnerHTML`; never put secrets in `VITE_*` env vars.
- Every catalog exercise needs a clip in `modules/exercise-player/clips` (keyed by `Exercise.animation`;
  a test enforces it). Poses are authored in anatomical/world angles via `clips/builders.ts`.
- All motion goes through `design/motion` tokens and must respect reduced motion.
- New colors go in `app/styles/tokens.css` (OKLCH) — contrast is unit-tested.
