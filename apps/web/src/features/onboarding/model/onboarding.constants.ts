import type { Equipment, ExperienceLevel, Goal, Screening, Severity } from '@hayde/domain';
import { EMPTY_SCREENING } from '@hayde/domain';

import type { OnboardingDraft, StepId } from './onboarding.types';

export const STEPS: readonly { id: StepId; title: string; subtitle: string }[] = [
  {
    id: 'goal',
    title: 'What do you want to achieve?',
    subtitle: 'Your main goal shapes every session in your plan.',
  },
  {
    id: 'activities',
    title: 'How do you like to train?',
    subtitle: 'Pick everything you enjoy. We picked a few to start you off.',
  },
  {
    id: 'schedule',
    title: 'Your week',
    subtitle: 'Realistic beats ambitious. You can change this any time.',
  },
  {
    id: 'about',
    title: 'About you',
    subtitle: 'This helps us set the right starting intensity.',
  },
  {
    id: 'injuries',
    title: 'Anything we should protect?',
    subtitle: 'Tap where it hurts. We will avoid or adapt movements that load that area.',
  },
  {
    id: 'screening',
    title: 'A quick health check',
    subtitle: 'Based on the PAR-Q+. Your answers stay private.',
  },
];

export const GOAL_OPTIONS: readonly { value: Goal; title: string; description: string }[] = [
  { value: 'muscle_gain', title: 'Build muscle', description: 'Get stronger and add lean mass' },
  { value: 'fat_loss', title: 'Lose fat', description: 'Burn more and keep your strength' },
  { value: 'endurance', title: 'Endurance', description: 'Run further, recover faster' },
  { value: 'flexibility', title: 'Flexibility', description: 'Move freely with yoga and Pilates' },
  {
    value: 'general_fitness',
    title: 'General fitness',
    description: 'A balanced mix of everything',
  },
  {
    value: 'mobility_recovery',
    title: 'Mobility & recovery',
    description: 'Ease stiffness and rebuild gently',
  },
];

export const EXPERIENCE_OPTIONS: readonly {
  value: ExperienceLevel;
  title: string;
  description: string;
}[] = [
  {
    value: 'beginner',
    title: 'New to this',
    description: 'Less than 6 months of regular training',
  },
  { value: 'intermediate', title: 'Some experience', description: '6 months to 2 years' },
  { value: 'advanced', title: 'Experienced', description: 'Consistent training for 2+ years' },
];

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  dumbbells: 'Dumbbells',
  barbell: 'Barbell',
  kettlebell: 'Kettlebell',
  bench: 'Bench',
  resistance_band: 'Resistance band',
  pull_up_bar: 'Pull-up bar',
  mat: 'Mat',
  box: 'Box / step',
};

export const SEVERITY_OPTIONS: readonly { value: Severity; label: string; description: string }[] =
  [
    { value: 1, label: 'Mild', description: 'Some discomfort, but it does not stop me' },
    { value: 2, label: 'Moderate', description: 'It limits some movements' },
    { value: 3, label: 'Severe', description: 'Recent injury, surgery or sharp pain' },
  ];

export const SCREENING_QUESTIONS: readonly { key: keyof Screening; label: string }[] = [
  {
    key: 'heartCondition',
    label: 'Has a doctor ever said you have a heart condition or high blood pressure?',
  },
  { key: 'chestPain', label: 'Do you feel pain in your chest at rest or during activity?' },
  {
    key: 'dizziness',
    label: 'Do you lose balance from dizziness, or have you lost consciousness recently?',
  },
  {
    key: 'chronicCondition',
    label: 'Do you have another chronic medical condition (e.g. diabetes)?',
  },
  { key: 'medication', label: 'Are you taking medication for a chronic condition?' },
  { key: 'pregnancy', label: 'Are you pregnant or less than 6 months postpartum?' },
];

export const INITIAL_DRAFT: OnboardingDraft = {
  goal: null,
  activities: [],
  daysPerWeek: 3,
  sessionMinutes: 40,
  equipment: ['mat'],
  experience: null,
  birthYear: '',
  heightCm: '',
  weightKg: '',
  conditions: [],
  screening: EMPTY_SCREENING,
  acceptedDisclaimer: false,
};

export const DRAFT_STORAGE_KEY = 'hayde.onboarding.draft';
