import type { Exercise } from '../catalog/types.ts';
import type { Equipment } from '../schemas/enums.ts';
import type { Assessment, BlockReason, SafetyContext } from './safety.types.ts';

/** Equipment we never block on — the floor works fine in place of a mat. */
const OPTIONAL_EQUIPMENT: readonly Equipment[] = ['mat'];

/**
 * Joint rule: an exercise is contraindicated when `load + severity > 3`.
 *  - mild (1)     → blocks only high-load moves (load 3)
 *  - moderate (2) → blocks medium & high load (load ≥ 2)
 *  - severe (3)   → blocks anything that loads the region at all (load ≥ 1)
 */
export const JOINT_TOLERANCE = 3;

export function assessExercise(exercise: Exercise, ctx: SafetyContext): Assessment {
  const reasons: BlockReason[] = [];

  for (const condition of ctx.conditions) {
    const load = exercise.jointLoad[condition.region] ?? 0;
    if (load + condition.severity > JOINT_TOLERANCE) {
      reasons.push({ kind: 'joint', region: condition.region, severity: condition.severity, load });
    }
  }

  if (ctx.conservative && exercise.impact >= 2) {
    reasons.push({ kind: 'impact', impact: exercise.impact });
  }

  const missing = exercise.equipment.filter(
    (item) => !OPTIONAL_EQUIPMENT.includes(item) && !ctx.equipment.includes(item),
  );
  if (missing.length > 0) reasons.push({ kind: 'equipment', missing });

  const maxDifficulty = ctx.conservative || ctx.experience === 'beginner' ? 2 : 3;
  if (exercise.difficulty > maxDifficulty) reasons.push({ kind: 'difficulty' });

  if (exercise.isPremium && !ctx.includePremium) reasons.push({ kind: 'premium' });

  if (ctx.excludedIds?.includes(exercise.id)) reasons.push({ kind: 'pain' });

  return { allowed: reasons.length === 0, reasons };
}

/** True when the ONLY problems are injury/pain related (used to explain substitutions). */
export function isBlockedForSafety(assessment: Assessment): boolean {
  return assessment.reasons.some(
    (r) => r.kind === 'joint' || r.kind === 'impact' || r.kind === 'pain',
  );
}

const REGION_LABEL: Record<string, string> = {
  neck: 'neck',
  shoulder: 'shoulder',
  elbow: 'elbow',
  wrist: 'wrist',
  upper_back: 'upper back',
  lower_back: 'lower back',
  hip: 'hip',
  knee: 'knee',
  ankle: 'ankle',
};

export function regionLabel(region: string): string {
  return REGION_LABEL[region] ?? region.replace(/_/g, ' ');
}

export function describeBlockReason(reason: BlockReason): string {
  switch (reason.kind) {
    case 'joint':
      return `Protects your ${regionLabel(reason.region)}`;
    case 'impact':
      return 'Avoids high impact while you get cleared to train';
    case 'equipment':
      return `Needs ${reason.missing.map((m) => m.replace(/_/g, ' ')).join(', ')}`;
    case 'difficulty':
      return 'Builds the foundation first';
    case 'premium':
      return 'Premium exercise';
    case 'pain':
      return 'You flagged pain on this movement';
  }
}
