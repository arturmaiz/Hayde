import {
  buildSafetyContext,
  EXERCISES,
  findSafeSubstitute,
  generateFallbackPlan,
  getExercise,
  type PlanItem,
  type WorkoutLog,
} from '@hayde/domain';

import { localDayKey } from '../../utils/date/date';
import type {
  AuthUser,
  Backend,
  Entitlement,
  NotificationPrefs,
  ProfileRecord,
  StoredPlan,
} from './backend.types';
import { DEFAULT_NOTIFICATION_PREFS } from './backend.types';
import { seedDemoHistory } from './demoSeed';
import { latency, readJson, removeKeys, sha256, sleep, uid, writeJson } from './demoStore';

interface DemoUser extends AuthUser {
  passwordHash: string;
}

const listeners = new Set<(user: AuthUser | null) => void>();

function currentUserId(): string | null {
  return readJson<string | null>('session', null);
}

function requireUser(): string {
  const id = currentUserId();
  if (!id) throw new Error('Not signed in');
  return id;
}

function users(): DemoUser[] {
  return readJson<DemoUser[]>('users', []);
}

function publicUser(u: DemoUser): AuthUser {
  return { id: u.id, email: u.email, displayName: u.displayName };
}

function emit(): void {
  const id = currentUserId();
  const user = users().find((u) => u.id === id);
  listeners.forEach((l) => l(user ? publicUser(user) : null));
}

const k = (key: string) => `${requireUser()}:${key}`;

function getEntitlement(): Entitlement {
  return readJson<Entitlement>(k('entitlement'), {
    tier: 'free',
    status: 'none',
    currentPeriodEnd: null,
  });
}

function adaptItem(item: PlanItem, toId: string): PlanItem {
  const to = getExercise(toId);
  if (!to) return item;
  const next: PlanItem = { ...item, exerciseId: toId };
  if (to.measure === 'reps' && !next.reps) {
    next.reps = 10;
    delete next.durationSec;
  }
  if (to.measure === 'time' && !next.durationSec) {
    next.durationSec = 40;
    delete next.reps;
  }
  return next;
}

/** In-browser backend: same contract as production, persisted in localStorage. */
export const demoBackend: Backend = {
  kind: 'demo',
  auth: {
    async getUser() {
      const id = currentUserId();
      const user = users().find((u) => u.id === id);
      return user ? publicUser(user) : null;
    },
    onChange(callback) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    async signUp({ email, password, displayName }) {
      await latency(500, 900);
      const normalized = email.trim().toLowerCase();
      if (users().some((u) => u.email === normalized))
        throw new Error('An account with this email already exists.');
      const user: DemoUser = {
        id: uid(),
        email: normalized,
        displayName: displayName.trim(),
        passwordHash: await sha256(password),
      };
      writeJson('users', [...users(), user]);
      writeJson('session', user.id);
      emit();
      return { needsConfirmation: false };
    },
    async signIn({ email, password }) {
      await latency(500, 900);
      const user = users().find((u) => u.email === email.trim().toLowerCase());
      if (!user || user.passwordHash !== (await sha256(password)))
        throw new Error('Email or password is incorrect.');
      writeJson('session', user.id);
      emit();
    },
    async signInWithMagicLink() {
      await latency();
    },
    async signInWithOAuth() {
      await latency();
      throw new Error('Social sign-in is available once the app is connected to Supabase.');
    },
    async signOut() {
      writeJson('session', null);
      emit();
    },
  },
  profile: {
    async get() {
      await latency(120, 300);
      return readJson<ProfileRecord | null>(k('profile'), null);
    },
    async save(input) {
      await latency(200, 400);
      const user = users().find((u) => u.id === requireUser());
      const current = readJson<ProfileRecord | null>(k('profile'), null) ?? {
        displayName: user?.displayName ?? '',
        units: 'metric',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        training: null,
        onboardedAt: null,
      };
      const next = { ...current, ...input };
      writeJson(k('profile'), next);
      return next;
    },
  },
  plans: {
    async getActive() {
      await latency(200, 500);
      return readJson<StoredPlan | null>(k('plan'), null);
    },
    async generate(reason) {
      const profile = readJson<ProfileRecord | null>(k('profile'), null);
      if (!profile?.training) throw new Error('Complete onboarding first.');
      const previous = readJson<StoredPlan | null>(k('plan'), null);
      const entitlement = getEntitlement();
      const excludedIds = readJson<string[]>(k('excluded'), []);
      // Simulate the AI round-trip so the generation experience is realistic.
      await sleep(reason === 'onboarding' ? 5200 : 3800);
      const version = (previous?.version ?? 0) + 1;
      const plan = generateFallbackPlan(profile.training, EXERCISES, {
        includePremium: entitlement.tier === 'premium',
        variant: version - 1,
        excludedIds,
      });
      const stored: StoredPlan = {
        id: uid(),
        version,
        source: 'rules',
        createdAt: new Date().toISOString(),
        blockStart: localDayKey(),
        plan,
      };
      writeJson(k('plan'), stored);
      if (reason === 'onboarding' && readJson<WorkoutLog[]>(k('logs'), []).length === 0) {
        writeJson(k('logs'), seedDemoHistory(plan));
        writeJson(k('demoData'), true);
      }
      return stored;
    },
    async swapExercise({ day, exerciseId }) {
      await latency(400, 700);
      const stored = readJson<StoredPlan | null>(k('plan'), null);
      const profile = readJson<ProfileRecord | null>(k('profile'), null);
      const original = getExercise(exerciseId);
      if (!stored || !profile?.training || !original) throw new Error('Nothing to swap.');
      const excluded = [...new Set([...readJson<string[]>(k('excluded'), []), exerciseId])];
      writeJson(k('excluded'), excluded);
      const ctx = buildSafetyContext(profile.training, {
        includePremium: getEntitlement().tier === 'premium',
        excludedIds: excluded,
      });
      const sub = findSafeSubstitute(original, EXERCISES, ctx);
      if (!sub) throw new Error('No safe alternative found — skip this one today.');
      const plan = structuredClone(stored.plan);
      const session = plan.sessions.find((s) => s.day === day);
      if (session) {
        for (const list of [session.warmup, session.main, session.cooldown]) {
          list.forEach((item, i) => {
            if (item.exerciseId === exerciseId) list[i] = adaptItem(item, sub.exercise.id);
          });
        }
      }
      plan.substitutions = [
        ...plan.substitutions,
        { from: exerciseId, to: sub.exercise.id, reason: 'You flagged discomfort' },
      ];
      const next = { ...stored, plan };
      writeJson(k('plan'), next);
      return { plan: next, from: exerciseId, to: sub.exercise.id, reason: sub.reason };
    },
  },
  logs: {
    async list() {
      await latency(150, 400);
      return readJson<WorkoutLog[]>(k('logs'), []);
    },
    async save(log) {
      await latency(150, 300);
      const logs = readJson<WorkoutLog[]>(k('logs'), []).filter((l) => l.id !== log.id);
      writeJson(
        k('logs'),
        [...logs, log].sort((a, b) => a.performedAt.localeCompare(b.performedAt)),
      );
    },
    async remove(id) {
      await latency(100, 200);
      writeJson(
        k('logs'),
        readJson<WorkoutLog[]>(k('logs'), []).filter((l) => l.id !== id),
      );
    },
  },
  billing: {
    async getEntitlement() {
      await latency(100, 250);
      return getEntitlement();
    },
    async startCheckout(interval) {
      await latency(700, 1100);
      const end = new Date();
      end.setMonth(end.getMonth() + (interval === 'yearly' ? 12 : 1));
      writeJson(k('entitlement'), {
        tier: 'premium',
        status: 'active',
        currentPeriodEnd: end.toISOString(),
      } satisfies Entitlement);
      return { url: null };
    },
    async openPortal() {
      await latency(400, 700);
      writeJson(k('entitlement'), {
        tier: 'free',
        status: 'canceled',
        currentPeriodEnd: null,
      } satisfies Entitlement);
      return { url: null };
    },
  },
  notifications: {
    async getPrefs() {
      return readJson<NotificationPrefs>(k('notifPrefs'), DEFAULT_NOTIFICATION_PREFS);
    },
    async savePrefs(prefs) {
      await latency(150, 300);
      writeJson(k('notifPrefs'), prefs);
    },
    async saveSubscription(subscription) {
      writeJson(k('pushSub'), subscription);
    },
    async removeSubscription() {
      writeJson(k('pushSub'), null);
    },
  },
  account: {
    async exportData() {
      const id = requireUser();
      const data: Record<string, unknown> = {};
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(`hayde:demo:${id}:`))
          data[key.split(':').pop()!] = JSON.parse(localStorage.getItem(key) ?? 'null');
      }
      return new Blob(
        [JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2)],
        { type: 'application/json' },
      );
    },
    async deleteAccount() {
      const id = requireUser();
      await latency(500, 800);
      removeKeys((key) => key.startsWith(`${id}:`));
      writeJson(
        'users',
        users().filter((u) => u.id !== id),
      );
      writeJson('session', null);
      emit();
    },
  },
};

export function isDemoData(): boolean {
  const id = currentUserId();
  return id ? readJson<boolean>(`${id}:demoData`, false) : false;
}
