import { useEffect, useMemo, useReducer } from 'react';

import type { BodyRegion, Goal, HealthCondition, Screening } from '@hayde/domain';

import { DRAFT_STORAGE_KEY, INITIAL_DRAFT, STEPS } from '../model/onboarding.constants';
import type { OnboardingDraft } from '../model/onboarding.types';
import { canAdvance, recommendedActivities } from '../utils/onboarding.utils';

interface State {
  index: number;
  /** +1 forward, -1 back: drives the slide direction of step transitions. */
  direction: 1 | -1;
  draft: OnboardingDraft;
}

type Action =
  | { type: 'patch'; patch: Partial<OnboardingDraft> }
  | { type: 'goal'; goal: Goal }
  | { type: 'toggle'; key: 'activities' | 'equipment'; value: string }
  | { type: 'condition'; condition: HealthCondition }
  | { type: 'removeCondition'; region: BodyRegion }
  | { type: 'screening'; key: keyof Screening; value: boolean }
  | { type: 'go'; delta: 1 | -1 };

function reducer(state: State, action: Action): State {
  const { draft } = state;
  switch (action.type) {
    case 'patch':
      return { ...state, draft: { ...draft, ...action.patch } };
    case 'goal': {
      // Re-seed activities while the user hasn't customised them yet.
      const untouched =
        draft.activities.length === 0 ||
        (draft.goal !== null && sameSet(draft.activities, recommendedActivities(draft.goal)));
      return {
        ...state,
        draft: {
          ...draft,
          goal: action.goal,
          activities: untouched ? recommendedActivities(action.goal) : draft.activities,
        },
      };
    }
    case 'toggle': {
      const list = draft[action.key] as string[];
      const next = list.includes(action.value)
        ? list.filter((v) => v !== action.value)
        : [...list, action.value];
      return { ...state, draft: { ...draft, [action.key]: next } };
    }
    case 'condition': {
      const rest = draft.conditions.filter((c) => c.region !== action.condition.region);
      return { ...state, draft: { ...draft, conditions: [...rest, action.condition] } };
    }
    case 'removeCondition':
      return {
        ...state,
        draft: { ...draft, conditions: draft.conditions.filter((c) => c.region !== action.region) },
      };
    case 'screening':
      return {
        ...state,
        draft: { ...draft, screening: { ...draft.screening, [action.key]: action.value } },
      };
    case 'go': {
      const index = Math.min(Math.max(state.index + action.delta, 0), STEPS.length);
      return { ...state, index, direction: action.delta };
    }
  }
}

function sameSet(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((v) => b.includes(v));
}

function loadDraft(): State {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<OnboardingDraft>;
      return { index: 0, direction: 1, draft: { ...INITIAL_DRAFT, ...saved } };
    }
  } catch {
    // Corrupt or unavailable storage: start fresh.
  }
  return { index: 0, direction: 1, draft: INITIAL_DRAFT };
}

/** Wizard state: current step, slide direction and the answers so far (kept for this tab). */
export function useOnboardingWizard() {
  const [state, dispatch] = useReducer(reducer, undefined, loadDraft);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state.draft));
    } catch {
      // Private mode / quota: persistence is a nicety, not a requirement.
    }
  }, [state.draft]);

  const step = STEPS[state.index];
  const isFinished = state.index >= STEPS.length;

  const actions = useMemo(
    () => ({
      patch: (patch: Partial<OnboardingDraft>) => dispatch({ type: 'patch', patch }),
      setGoal: (goal: Goal) => dispatch({ type: 'goal', goal }),
      toggleActivity: (value: string) => dispatch({ type: 'toggle', key: 'activities', value }),
      toggleEquipment: (value: string) => dispatch({ type: 'toggle', key: 'equipment', value }),
      setCondition: (condition: HealthCondition) => dispatch({ type: 'condition', condition }),
      removeCondition: (region: BodyRegion) => dispatch({ type: 'removeCondition', region }),
      setScreening: (key: keyof Screening, value: boolean) =>
        dispatch({ type: 'screening', key, value }),
      next: () => dispatch({ type: 'go', delta: 1 }),
      back: () => dispatch({ type: 'go', delta: -1 }),
    }),
    [],
  );

  return {
    ...state,
    step,
    isFinished,
    canContinue: step ? canAdvance(step.id, state.draft) : true,
    actions,
  };
}

export type OnboardingActions = ReturnType<typeof useOnboardingWizard>['actions'];
