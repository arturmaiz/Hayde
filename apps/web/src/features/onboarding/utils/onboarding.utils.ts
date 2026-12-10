import {
  ACTIVITY_TYPES,
  type ActivityType,
  EXERCISES,
  filterAllowedExercises,
  type Goal,
  GOAL_ACTIVITY_WEIGHTS,
  needsConservativeMode,
  regionLabel,
  type TrainingProfile,
  trainingProfileSchema,
} from '@hayde/domain';

import { GOAL_OPTIONS } from '../model/onboarding.constants';
import type { OnboardingDraft, StepId } from '../model/onboarding.types';

/** Activities that serve a goal best, strongest first: the top two, plus a third if it carries real weight. */
export function recommendedActivities(goal: Goal): ActivityType[] {
  const weights = GOAL_ACTIVITY_WEIGHTS[goal];
  const ranked = [...ACTIVITY_TYPES].sort((a, b) => (weights[b] ?? 0) - (weights[a] ?? 0));
  return ranked.filter((a, i) => i < 2 || (i === 2 && (weights[a] ?? 0) >= 1));
}

function optionalNumber(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : Number.NaN;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Field-level errors for the optional body metrics (empty = fine). */
export function aboutErrors(
  draft: OnboardingDraft,
): Partial<Record<'birthYear' | 'heightCm' | 'weightKg', string>> {
  const errors: Partial<Record<'birthYear' | 'heightCm' | 'weightKg', string>> = {};
  const year = optionalNumber(draft.birthYear);
  const height = optionalNumber(draft.heightCm);
  const weight = optionalNumber(draft.weightKg);
  if (
    year !== undefined &&
    !(Number.isInteger(year) && year >= 1920 && year <= CURRENT_YEAR - 13)
  ) {
    errors.birthYear = 'Enter a year between 1920 and ' + String(CURRENT_YEAR - 13);
  }
  if (height !== undefined && !(height >= 100 && height <= 250)) {
    errors.heightCm = 'Between 100 and 250 cm';
  }
  if (weight !== undefined && !(weight >= 30 && weight <= 300)) {
    errors.weightKg = 'Between 30 and 300 kg';
  }
  return errors;
}

/** Whether the user may continue past a step. */
export function canAdvance(step: StepId, draft: OnboardingDraft): boolean {
  switch (step) {
    case 'goal':
      return draft.goal !== null;
    case 'activities':
      return draft.activities.length > 0;
    case 'schedule':
      return draft.daysPerWeek >= 2 && draft.sessionMinutes >= 15;
    case 'about':
      return draft.experience !== null && Object.keys(aboutErrors(draft)).length === 0;
    case 'injuries':
      return true;
    case 'screening':
      return draft.acceptedDisclaimer;
  }
}

/** Converts the finished draft into the validated domain profile (throws on invalid input). */
export function draftToTrainingProfile(draft: OnboardingDraft): TrainingProfile {
  return trainingProfileSchema.parse({
    goal: draft.goal,
    activities: draft.activities,
    daysPerWeek: draft.daysPerWeek,
    sessionMinutes: draft.sessionMinutes,
    equipment: draft.equipment,
    experience: draft.experience,
    birthYear: optionalNumber(draft.birthYear),
    heightCm: optionalNumber(draft.heightCm),
    weightKg: optionalNumber(draft.weightKg),
    conditions: draft.conditions,
    screening: draft.screening,
  });
}

/** The story the plan-generation loader tells, personalised to this user's answers. */
export function buildGenerationStages(profile: TrainingProfile): string[] {
  const goal = GOAL_OPTIONS.find((g) => g.value === profile.goal)?.title.toLowerCase() ?? 'goal';
  const allowed = filterAllowedExercises(EXERCISES, {
    conditions: profile.conditions,
    conservative: needsConservativeMode(profile.screening),
    experience: profile.experience,
    equipment: profile.equipment,
    includePremium: true,
    excludedIds: [],
  }).length;

  const protect = profile.conditions
    .slice(0, 2)
    .map((c) => `Protecting your ${regionLabel(c.region)}`);

  return [
    `Analyzing your goal: ${goal}`,
    ...protect,
    `Choosing from ${String(allowed)} safe exercises`,
    `Balancing ${String(profile.daysPerWeek)} days of training`,
    'Setting your starting intensity',
  ];
}
