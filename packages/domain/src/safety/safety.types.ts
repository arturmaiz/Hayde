import type { BodyRegion, Equipment, ExperienceLevel, Severity } from '../schemas/enums.ts';
import type { HealthCondition } from '../schemas/profile.schema.ts';

export interface SafetyContext {
  conditions: readonly HealthCondition[];
  /** PAR-Q+ flagged: no high impact, no advanced moves, capped intensity. */
  conservative: boolean;
  experience: ExperienceLevel;
  equipment: readonly Equipment[];
  includePremium: boolean;
  /** Exercises the user flagged as painful recently. */
  excludedIds?: readonly string[];
}

export type BlockReason =
  | { kind: 'joint'; region: BodyRegion; severity: Severity; load: number }
  | { kind: 'impact'; impact: number }
  | { kind: 'equipment'; missing: Equipment[] }
  | { kind: 'difficulty' }
  | { kind: 'premium' }
  | { kind: 'pain' };

export interface Assessment {
  allowed: boolean;
  reasons: BlockReason[];
}
