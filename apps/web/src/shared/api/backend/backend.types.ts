import type { Plan, PlanSource, Tier, TrainingProfile, WorkoutLog } from '@hayde/domain';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export interface ProfileRecord {
  displayName: string;
  units: 'metric' | 'imperial';
  timezone: string;
  training: TrainingProfile | null;
  onboardedAt: string | null;
}

export interface StoredPlan {
  id: string;
  version: number;
  source: PlanSource;
  createdAt: string;
  /** YYYY-MM-DD (local) the block started — week index derives from it. */
  blockStart: string;
  plan: Plan;
}

export interface Entitlement {
  tier: Tier;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'none';
  currentPeriodEnd: string | null;
}

export interface NotificationPrefs {
  enabled: boolean;
  reminders: boolean;
  weeklyRecap: boolean;
  milestones: boolean;
  quietStart: number; // hour 0-23
  quietEnd: number;
}

export type GenerateReason = 'onboarding' | 'regenerate' | 'new_block';

export interface SwapResult {
  plan: StoredPlan;
  from: string;
  to: string;
  reason: string;
}

/**
 * The app's data-access contract. Two implementations:
 *  - supabaseBackend: production (RLS-protected Postgres + Edge Functions)
 *  - demoBackend: in-browser (localStorage) for previews, offline demos and E2E tests
 */
export interface Backend {
  readonly kind: 'supabase' | 'demo';
  auth: {
    getUser(): Promise<AuthUser | null>;
    onChange(callback: (user: AuthUser | null) => void): () => void;
    signUp(input: {
      email: string;
      password: string;
      displayName: string;
      captchaToken?: string;
    }): Promise<{ needsConfirmation: boolean }>;
    signIn(input: { email: string; password: string; captchaToken?: string }): Promise<void>;
    signInWithMagicLink(email: string): Promise<void>;
    signInWithOAuth(provider: 'google' | 'apple'): Promise<void>;
    signOut(): Promise<void>;
  };
  profile: {
    get(): Promise<ProfileRecord | null>;
    save(input: Partial<ProfileRecord>): Promise<ProfileRecord>;
  };
  plans: {
    getActive(): Promise<StoredPlan | null>;
    generate(reason: GenerateReason): Promise<StoredPlan>;
    swapExercise(input: { day: number; exerciseId: string }): Promise<SwapResult>;
  };
  logs: {
    list(): Promise<WorkoutLog[]>;
    save(log: WorkoutLog): Promise<void>;
    remove(id: string): Promise<void>;
  };
  billing: {
    getEntitlement(): Promise<Entitlement>;
    startCheckout(interval: 'monthly' | 'yearly'): Promise<{ url: string | null }>;
    openPortal(): Promise<{ url: string | null }>;
  };
  notifications: {
    getPrefs(): Promise<NotificationPrefs>;
    savePrefs(prefs: NotificationPrefs): Promise<void>;
    saveSubscription(subscription: PushSubscriptionJSON): Promise<void>;
    removeSubscription(endpoint: string): Promise<void>;
  };
  account: {
    exportData(): Promise<Blob>;
    deleteAccount(): Promise<void>;
  };
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: false,
  reminders: true,
  weeklyRecap: true,
  milestones: true,
  quietStart: 22,
  quietEnd: 8,
};
