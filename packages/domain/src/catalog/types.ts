import type {
  ActivityType,
  BodyRegion,
  Equipment,
  LoadLevel,
  Measure,
  MovementPattern,
  MuscleGroup,
} from '../schemas/enums.ts';

export interface Exercise {
  /** Stable slug: used as primary key everywhere (DB, plans, animations). */
  id: string;
  name: string;
  activity: ActivityType;
  patterns: MovementPattern[];
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  /** Equipment that is REQUIRED. Empty = bodyweight. */
  equipment: Equipment[];
  /** 1 = beginner friendly, 3 = advanced */
  difficulty: 1 | 2 | 3;
  /** How much the movement loads each region. Missing = 0. Drives the injury safety engine. */
  jointLoad: Partial<Record<BodyRegion, LoadLevel>>;
  /** Ground-impact level (jumping, running). Conservative mode blocks impact >= 2. */
  impact: LoadLevel;
  measure: Measure;
  unilateral: boolean;
  isPremium: boolean;
  summary: string;
  cues: string[];
  breathing: string;
  mistakes: string[];
  /** Easier variant of the same pattern, if any. */
  regressionId?: string;
  /** Harder variant of the same pattern, if any. */
  progressionId?: string;
  /** Key into the 3D animation registry. */
  animation: string;
}

type ExerciseInput = Omit<
  Exercise,
  'secondaryMuscles' | 'unilateral' | 'isPremium' | 'animation' | 'jointLoad' | 'impact'
> &
  Partial<
    Pick<
      Exercise,
      'secondaryMuscles' | 'unilateral' | 'isPremium' | 'animation' | 'jointLoad' | 'impact'
    >
  >;

/** Fills defaults so catalog entries stay short and readable. */
export function defineExercise(input: ExerciseInput): Exercise {
  return {
    secondaryMuscles: [],
    unilateral: false,
    isPremium: false,
    jointLoad: {},
    impact: 0,
    animation: input.id,
    ...input,
  };
}
