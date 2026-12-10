import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20).optional(),
  VITE_VAPID_PUBLIC_KEY: z.string().optional(),
  VITE_TURNSTILE_SITE_KEY: z.string().optional(),
  VITE_STRIPE_PRICE_MONTHLY: z.string().optional(),
  VITE_STRIPE_PRICE_YEARLY: z.string().optional(),
  VITE_DEMO_MODE: z.enum(['true', 'false']).optional(),
});

const parsed = envSchema.safeParse(import.meta.env);
if (!parsed.success) {
  console.error('Invalid environment configuration', parsed.error.issues);
}
const raw = parsed.success ? parsed.data : {};

const hasSupabase = Boolean(
  raw.VITE_SUPABASE_URL &&
  raw.VITE_SUPABASE_ANON_KEY &&
  !raw.VITE_SUPABASE_ANON_KEY.startsWith('replace'),
);

/** Validated, typed runtime configuration. Only PUBLIC values live here. */
export const env = {
  supabaseUrl: raw.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: raw.VITE_SUPABASE_ANON_KEY ?? '',
  vapidPublicKey: raw.VITE_VAPID_PUBLIC_KEY ?? '',
  turnstileSiteKey: raw.VITE_TURNSTILE_SITE_KEY ?? '',
  /** Demo mode runs entirely in the browser (no backend) — used for previews and E2E tests. */
  demoMode: raw.VITE_DEMO_MODE === 'true' || !hasSupabase,
} as const;
