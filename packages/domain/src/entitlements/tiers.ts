export const TIERS = ['free', 'premium'] as const;
export type Tier = (typeof TIERS)[number];

export interface TierFeatures {
  aiPlans: boolean;
  smartAdaptation: boolean;
  fullLibrary: boolean;
  advancedAnalytics: boolean;
  dataExportCsv: boolean;
  multipleGoals: boolean;
  /** On-demand regenerations per calendar month */
  regenerationsPerMonth: number;
  /** "This hurts → swap" actions per week */
  swapsPerWeek: number;
}

/** ONE feature matrix used by both the UI (to mirror) and the server (to enforce). */
export const TIER_FEATURES: Record<Tier, TierFeatures> = {
  free: {
    aiPlans: false,
    smartAdaptation: false,
    fullLibrary: false,
    advancedAnalytics: false,
    dataExportCsv: false,
    multipleGoals: false,
    regenerationsPerMonth: 1,
    swapsPerWeek: 3,
  },
  premium: {
    aiPlans: true,
    smartAdaptation: true,
    fullLibrary: true,
    advancedAnalytics: true,
    dataExportCsv: true,
    multipleGoals: true,
    regenerationsPerMonth: 8,
    swapsPerWeek: 1000,
  },
};

export function featuresFor(tier: Tier): TierFeatures {
  return TIER_FEATURES[tier];
}

export const PRICING = {
  monthly: { amount: 9.99, currency: 'USD', interval: 'month' },
  yearly: { amount: 59.99, currency: 'USD', interval: 'year' },
} as const;
