import type { Clip, Keyframe, LimbAngles, Pose } from '../model/pose.types';

/**
 * Authoring helpers. Limb poses can be written in WORLD angles, which is how a coach sees them
 * from the side: 0 = pointing straight down, −90 = pointing forward, +90 = pointing back,
 * ±180 = pointing up. `torso` is the trunk's forward lean (root pitch + spine flex).
 */

type Side = 'L' | 'R';

export function deepMerge(...poses: Pose[]): Pose {
  const out: Record<string, unknown> = {};
  for (const pose of poses) {
    for (const [k, v] of Object.entries(pose)) {
      const prev = out[k];
      out[k] =
        typeof v === 'object' && v && typeof prev === 'object' && prev
          ? { ...(prev as object), ...v }
          : v;
    }
  }
  return out as Pose;
}

/** Leg from world angles: thigh, shin, and foot (0 = flat, 90 = toes pointing down). */
export function leg(
  side: Side,
  pitch: number,
  thigh: number,
  shin: number,
  foot = 0,
  extra: Omit<LimbAngles, 'flex'> = {},
): Pose {
  return {
    [`hip${side}`]: { flex: pitch - thigh, ...extra },
    [`knee${side}`]: shin - thigh,
    [`ankle${side}`]: shin - foot,
  } as Pose;
}

export function legs(
  pitch: number,
  thigh: number,
  shin: number,
  foot = 0,
  extra: Omit<LimbAngles, 'flex'> = {},
): Pose {
  return deepMerge(
    leg('L', pitch, thigh, shin, foot, extra),
    leg('R', pitch, thigh, shin, foot, extra),
  );
}

/** Arm from world angles: upper arm and forearm, relative to the trunk's lean. */
export function arm(
  side: Side,
  torso: number,
  upper: number,
  fore: number,
  extra: Omit<LimbAngles, 'flex'> = {},
): Pose {
  return {
    [`shoulder${side}`]: { flex: torso - upper, ...extra },
    [`elbow${side}`]: upper - fore,
  } as Pose;
}

export function arms(
  torso: number,
  upper: number,
  fore: number,
  extra: Omit<LimbAngles, 'flex'> = {},
): Pose {
  return deepMerge(arm('L', torso, upper, fore, extra), arm('R', torso, upper, fore, extra));
}

/** Same joint values on both sides (abduction/rotation are mirrored by the solver). */
export function both(p: {
  hip?: LimbAngles;
  knee?: number;
  ankle?: number;
  shoulder?: LimbAngles;
  elbow?: number;
}): Pose {
  const out: Pose = {};
  if (p.hip) Object.assign(out, { hipL: p.hip, hipR: p.hip });
  if (p.knee !== undefined) Object.assign(out, { kneeL: p.knee, kneeR: p.knee });
  if (p.ankle !== undefined) Object.assign(out, { ankleL: p.ankle, ankleR: p.ankle });
  if (p.shoulder) Object.assign(out, { shoulderL: p.shoulder, shoulderR: p.shoulder });
  if (p.elbow !== undefined) Object.assign(out, { elbowL: p.elbow, elbowR: p.elbow });
  return out;
}

const SWAP: Record<string, string> = {
  hipL: 'hipR',
  hipR: 'hipL',
  kneeL: 'kneeR',
  kneeR: 'kneeL',
  ankleL: 'ankleR',
  ankleR: 'ankleL',
  shoulderL: 'shoulderR',
  shoulderR: 'shoulderL',
  elbowL: 'elbowR',
  elbowR: 'elbowL',
};

/** Left ↔ right: swaps limbs and flips sideways trunk motion. */
export function mirror(pose: Pose): Pose {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(pose)) out[SWAP[k] ?? k] = v;
  const p = out as Pose;
  if (p.spine) p.spine = { ...p.spine, side: -(p.spine.side ?? 0), twist: -(p.spine.twist ?? 0) };
  if (p.neck) p.neck = { ...p.neck, turn: -(p.neck.turn ?? 0) };
  if (p.root) p.root = { ...p.root, yaw: -(p.root.yaw ?? 0), roll: -(p.root.roll ?? 0) };
  return p;
}

export function key(at: number, label: string | undefined, ...parts: Pose[]): Keyframe {
  return label ? { at, label, pose: deepMerge(...parts) } : { at, pose: deepMerge(...parts) };
}

/** Relaxed standing arms. */
export const ARMS_REST: Pose = both({ shoulder: { abd: 8 }, elbow: 10 });
export const STAND: Pose = deepMerge(ARMS_REST);

/** Lying face up / face down / on the right side. */
export const SUPINE: Pose = { root: { pitch: -90 } };
export const PRONE: Pose = { root: { pitch: 90 } };
export const SIDE_LYING: Pose = { root: { roll: 90 } };

/** Hook-lying legs (knees up, feet flat) for a supine trunk. */
export const HOOK_LEGS: Pose = legs(-90, -135, 0);

/** A two-key alternating cycle: `a` then its mirror. */
export function alternating(
  a: Pose,
  labels: [string | undefined, string | undefined] = [undefined, undefined],
): Clip['keys'] {
  return [key(0, labels[0], a), key(0.5, labels[1], mirror(a))];
}

/** Four-key gait cycle from a contact pose and a passing pose. */
export function gait(contact: Pose, passing: Pose, label?: string): Clip['keys'] {
  return [
    key(0, label, contact),
    key(0.25, undefined, passing),
    key(0.5, undefined, mirror(contact)),
    key(0.75, undefined, mirror(passing)),
  ];
}

/** Hold with a slow breath (static poses). */
export function breathing(pose: Pose, label: string, depth = 3): Clip['keys'] {
  return [
    key(0, label, pose),
    key(0.5, undefined, pose, { spine: { flex: (pose.spine?.flex ?? 0) - depth } }),
  ];
}
