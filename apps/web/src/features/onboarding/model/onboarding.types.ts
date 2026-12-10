import type {
  ActivityType,
  Equipment,
  ExperienceLevel,
  Goal,
  HealthCondition,
  Screening,
} from '@hayde/domain';

/** The wizard's working state. Optional fields stay unset until the user answers them. */
export interface OnboardingDraft {
  goal: Goal | null;
  activities: ActivityType[];
  daysPerWeek: number;
  sessionMinutes: number;
  equipment: Equipment[];
  experience: ExperienceLevel | null;
  birthYear: string;
  heightCm: string;
  weightKg: string;
  conditions: HealthCondition[];
  screening: Screening;
  acceptedDisclaimer: boolean;
}

export type StepId = 'goal' | 'activities' | 'schedule' | 'about' | 'injuries' | 'screening';
