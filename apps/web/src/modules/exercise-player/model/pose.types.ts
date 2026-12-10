/**
 * Poses are authored in anatomical terms (degrees), not raw Euler angles, so clips read like a
 * coach's notes: "hips flexed 90°, knees 110°". The solver converts them to rotations.
 *
 * Conventions (the figure faces +z, up is +y, its right side is −x):
 *  - root.pitch  + tips the whole body forward (90 = lying face down, −90 = face up)
 *  - root.roll   + tips the body onto its right side (90 = lying on the right side)
 *  - spine.flex  + bends forward, − arches back · side + leans right · twist + turns left
 *  - hip/shoulder.flex + moves the limb forward/up · abd + moves it out to the side
 *    rot + rotates it externally (knee/forearm turns outward)
 *  - knee/elbow + bends · ankle + pulls the toes up (dorsiflexion)
 */
export interface LimbAngles {
  flex?: number;
  abd?: number;
  rot?: number;
}

export interface Pose {
  root?: { pitch?: number; yaw?: number; roll?: number; lift?: number };
  spine?: { flex?: number; side?: number; twist?: number };
  neck?: { flex?: number; turn?: number };
  hipL?: LimbAngles;
  hipR?: LimbAngles;
  kneeL?: number;
  kneeR?: number;
  ankleL?: number;
  ankleR?: number;
  shoulderL?: LimbAngles;
  shoulderR?: LimbAngles;
  elbowL?: number;
  elbowR?: number;
}

/** Flattened pose: one number per animatable channel, e.g. `hipL.flex`. */
export type PoseChannels = Record<string, number>;

export interface Keyframe {
  /** Normalised time in [0, 1). The clip loops back to the first key. */
  at: number;
  pose: Pose;
  /** Coaching phase that starts at this key, e.g. "Lower", "Drive up". */
  label?: string;
}

export type ContactPoint =
  | 'heelL'
  | 'heelR'
  | 'toeL'
  | 'toeR'
  | 'kneeL'
  | 'kneeR'
  | 'handL'
  | 'handR'
  | 'elbowL'
  | 'elbowR'
  | 'shoulderL'
  | 'shoulderR'
  | 'pelvis'
  | 'chest'
  | 'head';

/**
 * Vertical placement. `floor`: the lowest body surface rests on the floor (plus `root.lift`).
 * A contact anchor pins one surface point at a height (hands on a bar, back on a bench).
 */
export type Anchor = { kind: 'floor' } | { kind: 'contact'; point: ContactPoint; y: number };

/** Horizontal placement: which part stays planted while the rest moves. */
export type Plant = 'feet' | 'hands' | 'footL' | 'footR' | 'none';

export type Vec3 = readonly [number, number, number];

export type PropSpec =
  | { kind: 'mat' }
  | { kind: 'dumbbells'; grip?: 'pronated' | 'neutral' }
  | { kind: 'dumbbell'; hand: 'L' | 'R' | 'both'; grip?: 'pronated' | 'neutral' }
  | { kind: 'goblet' }
  | { kind: 'kettlebell' }
  | { kind: 'barbell' }
  | { kind: 'landmine'; pivot: Vec3; hand: 'L' | 'R' }
  | { kind: 'band'; from: ContactPoint | Vec3; to: ContactPoint | Vec3 }
  | { kind: 'box'; at: Vec3; size: Vec3 }
  | { kind: 'bench'; at: Vec3; along: 'x' | 'z'; length?: number }
  | { kind: 'bar'; y: number; z: number }
  | { kind: 'wall'; z: number };

export type CameraView = 'front' | 'side' | 'angle';

export interface Clip {
  /** Seconds per loop at 1× speed. */
  duration: number;
  keys: Keyframe[];
  /** Merged under every key: shared posture (e.g. lying face up). */
  base?: Pose;
  /** `ease` pauses at every key (reps); `spline` flows through them (gait, circles). */
  interpolation?: 'ease' | 'spline';
  anchor?: Anchor;
  plant?: Plant;
  props?: PropSpec[];
  view?: CameraView;
  /** Normalised time of the most recognisable frame (thumbnails, reduced motion). */
  hero?: number;
}
