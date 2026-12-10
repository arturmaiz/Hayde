import {
  type Plan,
  type PlanSource,
  TIERS,
  type TrainingProfile,
  type WorkoutLog,
  workoutLogSchema,
} from '@hayde/domain';

import { getSupabase } from '../supabaseClient';
import {
  type AuthUser,
  type Backend,
  DEFAULT_NOTIFICATION_PREFS,
  type Entitlement,
  type NotificationPrefs,
  type ProfileRecord,
  type StoredPlan,
  type SwapResult,
} from './backend.types';

const sb = () => getSupabase();

function toAuthUser(
  user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> } | null,
): AuthUser | null {
  if (!user) return null;
  const name = user.user_metadata?.['display_name'] ?? user.user_metadata?.['full_name'];
  return {
    id: user.id,
    email: user.email ?? '',
    displayName: typeof name === 'string' ? name : '',
  };
}

async function uid(): Promise<string> {
  const { data } = await sb().auth.getUser();
  if (!data.user) throw new Error('Not signed in');
  return data.user.id;
}

function fail(error: { message: string } | null, fallback: string): void {
  if (error) {
    console.error(error);
    throw new Error(fallback);
  }
}

async function invoke<T>(name: string, body?: unknown): Promise<T> {
  const { data, error } = await sb().functions.invoke<T>(name, { body: body ?? {} });
  if (error) {
    let message = 'Request failed. Please try again.';
    try {
      const ctx = (error as { context?: Response }).context;
      const payload = ctx ? ((await ctx.json()) as { error?: string }) : null;
      if (payload?.error) message = payload.error;
    } catch {
      /* keep generic message */
    }
    throw new Error(message);
  }
  return data as T;
}

interface PlanRow {
  id: string;
  version: number;
  source: PlanSource;
  created_at: string;
  block_start: string;
  plan: Plan;
}
const toStoredPlan = (row: PlanRow): StoredPlan => ({
  id: row.id,
  version: row.version,
  source: row.source,
  createdAt: row.created_at,
  blockStart: row.block_start,
  plan: row.plan,
});

/** Production backend: RLS-protected tables for reads/simple writes, Edge Functions for privileged work. */
export const supabaseBackend: Backend = {
  kind: 'supabase',
  auth: {
    async getUser() {
      const { data } = await sb().auth.getSession();
      return toAuthUser(data.session?.user ?? null);
    },
    onChange(callback) {
      const { data } = sb().auth.onAuthStateChange((_event, session) =>
        callback(toAuthUser(session?.user ?? null)),
      );
      return () => data.subscription.unsubscribe();
    },
    async signUp({ email, password, displayName, captchaToken }) {
      const { data, error } = await sb().auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: `${location.origin}/today`,
          ...(captchaToken ? { captchaToken } : {}),
        },
      });
      if (error) throw new Error(error.message);
      return { needsConfirmation: !data.session };
    },
    async signIn({ email, password, captchaToken }) {
      const { error } = await sb().auth.signInWithPassword({
        email,
        password,
        ...(captchaToken ? { options: { captchaToken } } : {}),
      });
      if (error) throw new Error('Email or password is incorrect.');
    },
    async signInWithMagicLink(email) {
      const { error } = await sb().auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${location.origin}/today` },
      });
      if (error) throw new Error(error.message);
    },
    async signInWithOAuth(provider) {
      const { error } = await sb().auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${location.origin}/today` },
      });
      if (error) throw new Error(error.message);
    },
    async signOut() {
      await sb().auth.signOut();
    },
  },
  profile: {
    async get() {
      const { data, error } = await sb()
        .from('profiles')
        .select('display_name, units, timezone, training, onboarded_at')
        .maybeSingle();
      fail(error, 'Could not load your profile.');
      if (!data) return null;
      return {
        displayName: data.display_name ?? '',
        units: data.units ?? 'metric',
        timezone: data.timezone ?? 'UTC',
        training: (data.training as TrainingProfile | null) ?? null,
        onboardedAt: data.onboarded_at,
      };
    },
    async save(input) {
      const id = await uid();
      const row: Record<string, unknown> = { id };
      if (input.displayName !== undefined) row['display_name'] = input.displayName;
      if (input.units !== undefined) row['units'] = input.units;
      if (input.timezone !== undefined) row['timezone'] = input.timezone;
      if (input.training !== undefined) row['training'] = input.training;
      if (input.onboardedAt !== undefined) row['onboarded_at'] = input.onboardedAt;
      const { data, error } = await sb()
        .from('profiles')
        .upsert(row)
        .select('display_name, units, timezone, training, onboarded_at')
        .single();
      fail(error, 'Could not save your profile.');
      return {
        displayName: data!.display_name ?? '',
        units: data!.units,
        timezone: data!.timezone,
        training: data!.training,
        onboardedAt: data!.onboarded_at,
      } satisfies ProfileRecord;
    },
  },
  plans: {
    async getActive() {
      const { data, error } = await sb()
        .from('plans')
        .select('id, version, source, created_at, block_start, plan')
        .eq('status', 'active')
        .maybeSingle<PlanRow>();
      fail(error, 'Could not load your plan.');
      return data ? toStoredPlan(data) : null;
    },
    async generate(reason) {
      const row = await invoke<PlanRow>('generate-plan', { reason });
      return toStoredPlan(row);
    },
    async swapExercise(input) {
      const result = await invoke<Omit<SwapResult, 'plan'> & { plan: PlanRow }>(
        'swap-exercise',
        input,
      );
      return { ...result, plan: toStoredPlan(result.plan) };
    },
  },
  logs: {
    async list() {
      const { data, error } = await sb()
        .from('workout_logs')
        .select(
          'id, plan_session_day, activity, title, performed_at, duration_min, perceived_exertion, mood, notes, sets',
        )
        .order('performed_at', { ascending: true })
        .limit(2000);
      fail(error, 'Could not load your workouts.');
      return (data ?? []).map((r): WorkoutLog => ({
        id: r.id,
        planSessionDay: r.plan_session_day,
        activity: r.activity,
        title: r.title,
        performedAt: r.performed_at,
        durationMin: r.duration_min,
        ...(r.perceived_exertion !== null && r.perceived_exertion !== undefined
          ? { perceivedExertion: r.perceived_exertion }
          : {}),
        ...(r.mood !== null && r.mood !== undefined ? { mood: r.mood } : {}),
        ...(r.notes ? { notes: r.notes } : {}),
        sets: r.sets ?? [],
      }));
    },
    async save(log) {
      const valid = workoutLogSchema.parse(log);
      const { error } = await sb()
        .from('workout_logs')
        .upsert({
          id: valid.id,
          user_id: await uid(),
          plan_session_day: valid.planSessionDay,
          activity: valid.activity,
          title: valid.title,
          performed_at: valid.performedAt,
          duration_min: valid.durationMin,
          perceived_exertion: valid.perceivedExertion ?? null,
          mood: valid.mood ?? null,
          notes: valid.notes ?? null,
          sets: valid.sets,
        });
      fail(error, 'Could not save your workout.');
    },
    async remove(id) {
      const { error } = await sb().from('workout_logs').delete().eq('id', id);
      fail(error, 'Could not delete the workout.');
    },
  },
  billing: {
    async getEntitlement() {
      const { data, error } = await sb()
        .from('entitlements')
        .select('tier, status, current_period_end')
        .maybeSingle();
      fail(error, 'Could not load your subscription.');
      if (!data || !TIERS.includes(data.tier))
        return { tier: 'free', status: 'none', currentPeriodEnd: null } satisfies Entitlement;
      const active = data.status === 'active' || data.status === 'trialing';
      return {
        tier: active ? data.tier : 'free',
        status: data.status,
        currentPeriodEnd: data.current_period_end,
      };
    },
    async startCheckout(interval) {
      return invoke<{ url: string }>('create-checkout', { interval });
    },
    async openPortal() {
      return invoke<{ url: string }>('customer-portal');
    },
  },
  notifications: {
    async getPrefs() {
      const { data, error } = await sb()
        .from('notification_prefs')
        .select('enabled, reminders, weekly_recap, milestones, quiet_start, quiet_end')
        .maybeSingle();
      fail(error, 'Could not load notification settings.');
      if (!data) return DEFAULT_NOTIFICATION_PREFS;
      return {
        enabled: data.enabled,
        reminders: data.reminders,
        weeklyRecap: data.weekly_recap,
        milestones: data.milestones,
        quietStart: data.quiet_start,
        quietEnd: data.quiet_end,
      } satisfies NotificationPrefs;
    },
    async savePrefs(prefs) {
      const { error } = await sb()
        .from('notification_prefs')
        .upsert({
          user_id: await uid(),
          enabled: prefs.enabled,
          reminders: prefs.reminders,
          weekly_recap: prefs.weeklyRecap,
          milestones: prefs.milestones,
          quiet_start: prefs.quietStart,
          quiet_end: prefs.quietEnd,
        });
      fail(error, 'Could not save notification settings.');
    },
    async saveSubscription(subscription) {
      const { error } = await sb()
        .from('push_subscriptions')
        .upsert(
          {
            user_id: await uid(),
            endpoint: subscription.endpoint,
            p256dh: subscription.keys?.['p256dh'],
            auth: subscription.keys?.['auth'],
            user_agent: navigator.userAgent.slice(0, 200),
          },
          { onConflict: 'endpoint' },
        );
      fail(error, 'Could not enable notifications on this device.');
    },
    async removeSubscription(endpoint) {
      const { error } = await sb().from('push_subscriptions').delete().eq('endpoint', endpoint);
      fail(error, 'Could not disable notifications on this device.');
    },
  },
  account: {
    async exportData() {
      const data = await invoke<unknown>('export-data');
      return new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    },
    async deleteAccount() {
      await invoke('delete-account', { confirm: 'DELETE' });
      await sb().auth.signOut();
    },
  },
};
