import { z } from 'zod';

import {
  activityTypeSchema,
  bodyRegionSchema,
  equipmentSchema,
  experienceSchema,
  goalSchema,
  severitySchema,
} from './enums.ts';

export const healthConditionSchema = z.object({
  region: bodyRegionSchema,
  severity: severitySchema,
  /** Free text from the user. Untrusted: never interpreted as instructions. */
  note: z.string().trim().max(280).optional(),
});
export type HealthCondition = z.infer<typeof healthConditionSchema>;

/** PAR-Q+ style screening. Any `true` switches the plan to conservative mode. */
export const screeningSchema = z.object({
  heartCondition: z.boolean(),
  chestPain: z.boolean(),
  dizziness: z.boolean(),
  chronicCondition: z.boolean(),
  medication: z.boolean(),
  pregnancy: z.boolean(),
});
export type Screening = z.infer<typeof screeningSchema>;

export const trainingProfileSchema = z.object({
  goal: goalSchema,
  activities: z.array(activityTypeSchema).min(1).max(6),
  daysPerWeek: z.number().int().min(2).max(6),
  sessionMinutes: z.number().int().min(15).max(120),
  equipment: z.array(equipmentSchema).max(8),
  experience: experienceSchema,
  birthYear: z.number().int().min(1920).max(2015).optional(),
  heightCm: z.number().min(100).max(250).optional(),
  weightKg: z.number().min(30).max(300).optional(),
  conditions: z.array(healthConditionSchema).max(9),
  screening: screeningSchema,
  /** Optional free-text notes. Untrusted user input. */
  notes: z.string().trim().max(500).optional(),
});
export type TrainingProfile = z.infer<typeof trainingProfileSchema>;

export function needsConservativeMode(screening: Screening): boolean {
  return Object.values(screening).some(Boolean);
}

export const EMPTY_SCREENING: Screening = {
  heartCondition: false,
  chestPain: false,
  dizziness: false,
  chronicCondition: false,
  medication: false,
  pregnancy: false,
};
