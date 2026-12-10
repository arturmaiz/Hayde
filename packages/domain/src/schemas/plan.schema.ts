import { z } from 'zod';

import { activityTypeSchema } from './enums.ts';

export const planItemSchema = z.object({
  exerciseId: z.string().min(1).max(64),
  sets: z.number().int().min(1).max(8),
  /** Target reps per set (reps-measured exercises). */
  reps: z.number().int().min(1).max(50).optional(),
  /** Work duration per set in seconds (time-measured exercises). */
  durationSec: z.number().int().min(5).max(7200).optional(),
  /** Distance in meters (distance-measured exercises). */
  distanceM: z.number().int().min(100).max(50000).optional(),
  restSec: z.number().int().min(0).max(600),
  /** Target rate of perceived exertion (1–10). */
  rpe: z.number().min(1).max(10),
  notes: z.string().max(200).optional(),
});
export type PlanItem = z.infer<typeof planItemSchema>;

export const planSessionSchema = z.object({
  /** 0 = Monday … 6 = Sunday */
  day: z.number().int().min(0).max(6),
  title: z.string().min(1).max(60),
  focus: z.string().max(120),
  activity: activityTypeSchema,
  estimatedMinutes: z.number().int().min(5).max(180),
  warmup: z.array(planItemSchema).max(6),
  main: z.array(planItemSchema).min(1).max(12),
  cooldown: z.array(planItemSchema).max(6),
});
export type PlanSession = z.infer<typeof planSessionSchema>;

export const substitutionSchema = z.object({
  from: z.string().max(64),
  to: z.string().max(64),
  reason: z.string().max(200),
});
export type Substitution = z.infer<typeof substitutionSchema>;

/** A weekly template that repeats for a training block (4 weeks, week 4 = deload). */
export const planSchema = z.object({
  title: z.string().min(1).max(80),
  summary: z.string().max(600),
  blockWeeks: z.number().int().min(1).max(8),
  sessions: z.array(planSessionSchema).min(1).max(7),
  substitutions: z.array(substitutionSchema).max(30),
  safetyNotes: z.array(z.string().max(240)).max(10),
});
export type Plan = z.infer<typeof planSchema>;

export type PlanSource = 'ai' | 'rules';
