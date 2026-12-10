/** Segment lengths of the mannequin, in metres (a ~1.78 m adult). */
export const RIG = {
  hipOffset: { x: 0.1, y: -0.05 },
  thigh: 0.44,
  shin: 0.43,
  footDrop: 0.065,
  heelBack: 0.05,
  toeForward: 0.16,
  abdomen: 0.21,
  chest: 0.27,
  shoulderOffset: { x: 0.185, y: 0.22 },
  neck: 0.07,
  headCenter: 0.12,
  upperArm: 0.29,
  forearm: 0.26,
  hand: 0.07,
} as const;

/** Radii of the surfaces used for ground contact (match the rendered geometry). */
export const CONTACT_RADIUS = {
  heel: 0.03,
  toe: 0.025,
  knee: 0.06,
  hand: 0.04,
  elbow: 0.045,
  shoulder: 0.065,
  pelvis: 0.12,
  chest: 0.13,
  head: 0.105,
} as const;

/** Body segments: what the renderer draws and muscle highlighting targets. */
export const SEGMENTS = [
  'head',
  'neck',
  'chest',
  'abdomen',
  'pelvis',
  'deltL',
  'deltR',
  'upperArmL',
  'upperArmR',
  'forearmL',
  'forearmR',
  'handL',
  'handR',
  'thighL',
  'thighR',
  'shinL',
  'shinR',
  'footL',
  'footR',
] as const;
export type Segment = (typeof SEGMENTS)[number];
