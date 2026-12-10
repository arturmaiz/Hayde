import { z } from 'zod';

/** Activities the app can program. Each has its own accent hue in the design system. */
export const ACTIVITY_TYPES = [
  'strength',
  'running',
  'yoga',
  'pilates',
  'hiit',
  'mobility',
] as const;
export const activityTypeSchema = z.enum(ACTIVITY_TYPES);
export type ActivityType = z.infer<typeof activityTypeSchema>;

export const GOALS = [
  'muscle_gain',
  'fat_loss',
  'endurance',
  'flexibility',
  'general_fitness',
  'mobility_recovery',
] as const;
export const goalSchema = z.enum(GOALS);
export type Goal = z.infer<typeof goalSchema>;

export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export const experienceSchema = z.enum(EXPERIENCE_LEVELS);
export type ExperienceLevel = z.infer<typeof experienceSchema>;

export const EQUIPMENT = [
  'dumbbells',
  'barbell',
  'kettlebell',
  'bench',
  'resistance_band',
  'pull_up_bar',
  'mat',
  'box',
] as const;
export const equipmentSchema = z.enum(EQUIPMENT);
export type Equipment = z.infer<typeof equipmentSchema>;

/** Body regions a user can report a condition for. Each exercise declares its load per region. */
export const BODY_REGIONS = [
  'neck',
  'shoulder',
  'elbow',
  'wrist',
  'upper_back',
  'lower_back',
  'hip',
  'knee',
  'ankle',
] as const;
export const bodyRegionSchema = z.enum(BODY_REGIONS);
export type BodyRegion = z.infer<typeof bodyRegionSchema>;

/** 1 = mild (some discomfort), 2 = moderate (limits some movements), 3 = severe (acute / post-op). */
export const severitySchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type Severity = z.infer<typeof severitySchema>;

/** 0 = no load on the region, 3 = high load. */
export type LoadLevel = 0 | 1 | 2 | 3;

export const MUSCLE_GROUPS = [
  'chest',
  'lats',
  'upper_back',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'core',
  'obliques',
  'lower_back',
  'glutes',
  'quads',
  'hamstrings',
  'adductors',
  'hip_flexors',
  'calves',
] as const;
export const muscleGroupSchema = z.enum(MUSCLE_GROUPS);
export type MuscleGroup = z.infer<typeof muscleGroupSchema>;

/** Movement patterns: used to compose balanced sessions and to find safe substitutions. */
export const MOVEMENT_PATTERNS = [
  'squat',
  'lunge',
  'hinge',
  'horizontal_push',
  'vertical_push',
  'horizontal_pull',
  'vertical_pull',
  'carry',
  'core_stability',
  'core_flexion',
  'core_rotation',
  'isolation_upper',
  'isolation_lower',
  'locomotion',
  'plyometric',
  'balance',
  'flexibility',
  'mobility',
  'breathing',
] as const;
export const movementPatternSchema = z.enum(MOVEMENT_PATTERNS);
export type MovementPattern = z.infer<typeof movementPatternSchema>;

/** How an exercise is dosed. */
export const MEASURES = ['reps', 'time', 'distance'] as const;
export type Measure = (typeof MEASURES)[number];

export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const; // 0 = Monday
export type Weekday = (typeof WEEKDAYS)[number];
