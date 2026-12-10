import type { ActivityType, Goal } from '../../schemas/enums.ts';

/** How much each activity serves a goal. Used to distribute the training days. */
export const GOAL_ACTIVITY_WEIGHTS: Record<Goal, Partial<Record<ActivityType, number>>> = {
  muscle_gain: { strength: 4, hiit: 0.6, running: 0.4, mobility: 0.6, yoga: 0.5, pilates: 0.6 },
  fat_loss: { strength: 2.2, hiit: 2, running: 1.6, pilates: 0.6, yoga: 0.4, mobility: 0.4 },
  endurance: { running: 3.5, strength: 1.2, hiit: 1, mobility: 0.6, yoga: 0.6, pilates: 0.5 },
  flexibility: { yoga: 3, mobility: 2, pilates: 2, strength: 0.6, running: 0.3, hiit: 0.3 },
  general_fitness: { strength: 2, running: 1.2, hiit: 1, yoga: 1, pilates: 1, mobility: 0.8 },
  mobility_recovery: { mobility: 3, yoga: 2.2, pilates: 2, strength: 1, running: 0.4, hiit: 0.1 },
};

/** Days of the week used for N sessions (0 = Monday): spreads recovery evenly. */
export const DAY_LAYOUTS: Record<number, number[]> = {
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
};
