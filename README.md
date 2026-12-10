# Hayde

**Training that bends around your body.** Hayde builds a personal workout plan from your goals,
schedule, equipment and injuries — then keeps it fresh and progressive, shows every exercise on an
interactive 3D model, and visualizes your progress.

- 🏋️ Strength · 🏃 Running · 🧘 Yoga · Pilates · HIIT · Mobility
- 🛡️ Injury-aware: every exercise is screened against your reported conditions and swapped with a reason
- 🤖 Hybrid AI: Claude designs Premium plans inside a safety allowlist; a deterministic validator checks every plan
- 🧍 3D form coach — no external videos
- 📈 Progress analytics, streaks, milestones and push notifications
- 🔒 Supabase Row-Level Security, strict CSP, server-enforced entitlements

## Quick start

```bash
npm install
npm run dev
```

Without Supabase credentials the app runs in **demo mode** (everything stored in your browser).
See [docs/SETUP.md](docs/SETUP.md) to connect Supabase, Anthropic, Stripe and Web Push.

## Docs

- [Architecture & folder conventions](docs/ARCHITECTURE.md)
- [Setup & deployment](docs/SETUP.md)
- [Security](docs/SECURITY.md)
- [Design & motion system](docs/DESIGN.md)
