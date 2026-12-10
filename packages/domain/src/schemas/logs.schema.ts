import { z } from 'zod';

export const setLogSchema = z.object({
  exerciseId: z.string().min(1).max(64),
  setNumber: z.number().int().min(1).max(20),
  reps: z.number().int().min(0).max(200).optional(),
  weightKg: z.number().min(0).max(1000).optional(),
  durationSec: z.number().int().min(0).max(36000).optional(),
  distanceM: z.number().int().min(0).max(200000).optional(),
  rpe: z.number().min(1).max(10).optional(),
  painFlag: z.boolean().default(false),
});
export type SetLog = z.infer<typeof setLogSchema>;

export const workoutLogSchema = z.object({
  id: z.string().min(1).max(64),
  planSessionDay: z.number().int().min(0).max(6).nullable(),
  activity: z.string().max(20),
  title: z.string().max(80),
  /** ISO timestamp */
  performedAt: z.string().datetime({ offset: true }),
  durationMin: z.number().int().min(1).max(600),
  perceivedExertion: z.number().min(1).max(10).optional(),
  mood: z.number().int().min(1).max(5).optional(),
  notes: z.string().max(500).optional(),
  sets: z.array(setLogSchema).max(200),
});
export type WorkoutLog = z.infer<typeof workoutLogSchema>;
