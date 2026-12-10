import type { Clip, Pose } from '../model/pose.types';
import {
  arm,
  arms,
  both,
  breathing,
  deepMerge,
  key,
  leg,
  legs,
  mirror,
  PRONE,
  SIDE_LYING,
  STAND,
  SUPINE,
} from './builders';
import { quadruped } from './strength.clips';

const MAT = [{ kind: 'mat' as const }];

// ─── Yoga ───────────────────────────────────────────────────────────────────
const mountainPose: Clip = {
  duration: 5,
  view: 'front',
  keys: [
    key(0, 'Inhale — grow tall', both({ shoulder: { abd: 10, rot: 30 }, elbow: 4 })),
    key(
      0.5,
      'Exhale — soften the shoulders',
      { spine: { flex: -3 }, neck: { flex: -3 } },
      both({ shoulder: { abd: 15, rot: 30 }, elbow: 4 }),
    ),
  ],
};

const dog = deepMerge({ root: { pitch: 135 } }, legs(135, 45, 45), arms(135, -45, -45, { abd: 8 }));
const downwardDog: Clip = {
  duration: 5,
  view: 'side',
  plant: 'hands',
  hero: 0,
  props: MAT,
  keys: [
    key(0, 'Lift hips up and back', dog),
    key(0.25, 'Pedal the heels', dog, { kneeR: 32, ankleR: 12 }),
    key(0.5, undefined, dog),
    key(0.75, undefined, dog, { kneeL: 32, ankleL: 12 }),
  ],
};

const childsPose: Clip = {
  duration: 5,
  view: 'side',
  plant: 'none',
  props: MAT,
  keys: breathing(
    deepMerge(
      { root: { pitch: 100 }, neck: { flex: 10 } },
      legs(100, -60, 90, 180, { abd: 12 }),
      arms(100, -92, -92, { abd: 10 }),
    ),
    'Sink hips back, breathe into your back',
    -6,
  ),
};

const warrior = (bend: number): Pose =>
  deepMerge(
    { neck: { turn: -70 } },
    { hipR: { abd: 32 + bend * 0.12, rot: 80 }, kneeR: bend, ankleR: 0 },
    { hipL: { abd: 34, rot: 15 } },
    both({ shoulder: { abd: 90 }, elbow: 0 }),
  );
const warriorTwo: Clip = {
  duration: 5,
  view: 'front',
  hero: 0.5,
  props: MAT,
  keys: [
    key(0, 'Bend the front knee over the ankle', warrior(25)),
    key(0.45, 'Hold — gaze past your hand', warrior(85)),
    key(0.62, undefined, warrior(85)),
  ],
};

const chair = deepMerge(
  { root: { pitch: 25 } },
  legs(25, -60, 25),
  arms(25, -155, -155, { abd: 6 }),
);
const chairPose: Clip = {
  duration: 5,
  view: 'side',
  hero: 0.5,
  keys: [
    key(
      0,
      'Sit back as if into a chair',
      STAND,
      both({ shoulder: { flex: 175, abd: 6 }, elbow: 0 }),
    ),
    key(0.4, 'Hold — breathe steadily', chair),
    key(0.7, 'Rise to stand', chair, { spine: { flex: -3 } }),
  ],
};

const treeLeg: Pose = { hipR: { flex: 38, abd: 58, rot: 70 }, kneeR: 140, ankleR: -20 };
const treePose: Clip = {
  duration: 6,
  view: 'front',
  plant: 'footL',
  hero: 0.5,
  keys: [
    key(
      0,
      'Press foot and thigh together',
      treeLeg,
      both({ shoulder: { flex: 30, abd: -10, rot: -40 }, elbow: 122 }),
    ),
    key(
      0.4,
      'Grow tall through the crown',
      treeLeg,
      both({ shoulder: { flex: 175, abd: 10 }, elbow: 18 }),
    ),
    key(0.7, undefined, treeLeg, both({ shoulder: { flex: 175, abd: 10 }, elbow: 18 })),
  ],
};

const proneLegs = legs(90, 90, 90, 180);
const cobra: Clip = {
  duration: 5,
  view: 'side',
  plant: 'none',
  hero: 0.5,
  props: MAT,
  keys: [
    key(
      0,
      'Press up, lengthen your spine',
      PRONE,
      proneLegs,
      both({ shoulder: { flex: -32, abd: 25 }, elbow: 120 }),
    ),
    key(
      0.45,
      'Lower slowly',
      PRONE,
      proneLegs,
      { spine: { flex: -44 }, neck: { flex: -14 } },
      both({ shoulder: { flex: 42, abd: 14 }, elbow: 20 }),
    ),
    key(
      0.6,
      undefined,
      PRONE,
      proneLegs,
      { spine: { flex: -44 }, neck: { flex: -14 } },
      both({ shoulder: { flex: 42, abd: 14 }, elbow: 20 }),
    ),
  ],
};

const seatedLegs = (pitch: number) => legs(pitch, -90, -90, -90);
const seatedForwardFold: Clip = {
  duration: 6,
  view: 'side',
  plant: 'none',
  hero: 0.5,
  props: MAT,
  keys: [
    key(
      0,
      'Inhale — sit tall',
      { root: { pitch: -4 } },
      seatedLegs(-4),
      both({ shoulder: { flex: 172, abd: 8 }, elbow: 0 }),
    ),
    key(
      0.45,
      'Exhale — fold from the hips',
      { root: { pitch: 32 }, spine: { flex: 38 }, neck: { flex: 15 } },
      seatedLegs(32),
      arms(70, -70, -70, { abd: 6 }),
    ),
    key(
      0.62,
      undefined,
      { root: { pitch: 32 }, spine: { flex: 38 }, neck: { flex: 15 } },
      seatedLegs(32),
      arms(70, -70, -70, { abd: 6 }),
    ),
  ],
};

const pigeonUp = deepMerge(
  { root: { pitch: 10 } },
  { hipR: { flex: 90, abd: 40, rot: 85 }, kneeR: 100, ankleR: -20 },
  leg('L', 10, 90, 90, 180),
  arms(10, -8, -8, { abd: 18 }),
);
const pigeonDown = deepMerge(
  { root: { pitch: 65 }, spine: { flex: 20 } },
  { hipR: { flex: 145, abd: 40, rot: 85 }, kneeR: 100, ankleR: -20 },
  leg('L', 65, 90, 90, 180),
  arms(85, -86, -86, { abd: 12 }),
);
const pigeonPose: Clip = {
  duration: 7,
  view: 'angle',
  plant: 'none',
  hero: 0,
  props: MAT,
  keys: [
    key(0, 'Square the hips', pigeonUp),
    key(0.4, 'Fold forward and breathe', pigeonDown),
    key(0.7, undefined, pigeonDown),
  ],
};

const catCow: Clip = {
  duration: 5,
  view: 'side',
  hero: 0.5,
  props: MAT,
  keys: [
    key(
      0,
      'Inhale — cow',
      quadruped,
      { spine: { flex: -26 }, neck: { flex: -20 } },
      both({ shoulder: { flex: 64 } }),
    ),
    key(
      0.5,
      'Exhale — cat',
      quadruped,
      { spine: { flex: 30 }, neck: { flex: 26 } },
      both({ shoulder: { flex: 120 } }),
    ),
  ],
};

const savasana: Clip = {
  duration: 6,
  view: 'angle',
  props: MAT,
  keys: breathing(
    deepMerge(
      SUPINE,
      both({ hip: { abd: 10, rot: 30 }, ankle: -20, shoulder: { abd: 28, rot: 60 }, elbow: 10 }),
    ),
    'Breathe slowly and let go',
    2,
  ),
};

// ─── Pilates ────────────────────────────────────────────────────────────────
const hundredBase = deepMerge(
  SUPINE,
  { spine: { flex: 34 }, neck: { flex: 16 } },
  both({ hip: { flex: 45 }, knee: 0, ankle: -30 }),
);
const theHundred: Clip = {
  duration: 0.7,
  view: 'side',
  interpolation: 'spline',
  props: MAT,
  keys: [
    key(0, 'Pump the arms — breathe in 5, out 5', hundredBase, arms(-56, -80, -80, { abd: 8 })),
    key(0.5, undefined, hundredBase, arms(-56, -96, -96, { abd: 8 })),
  ],
};

const rollUpMid = deepMerge(
  { root: { pitch: -60 }, spine: { flex: 50 }, neck: { flex: 15 } },
  legs(-60, -90, -90, -90),
  arms(-10, -70, -70, { abd: 6 }),
);
const rollUp: Clip = {
  duration: 7,
  view: 'side',
  plant: 'none',
  hero: 0.5,
  props: MAT,
  keys: [
    key(
      0,
      'Peel up one vertebra at a time',
      SUPINE,
      both({ hip: { flex: 0 }, ankle: 0, shoulder: { flex: 178, abd: 6 }, elbow: 0 }),
    ),
    key(0.28, undefined, rollUpMid),
    key(
      0.5,
      'Roll back down slowly',
      { root: { pitch: 18 }, spine: { flex: 46 }, neck: { flex: 15 } },
      legs(18, -90, -90, -90),
      arms(64, -76, -76, { abd: 6 }),
    ),
    key(0.74, undefined, rollUpMid),
  ],
};

const legStretch = deepMerge(
  SUPINE,
  { spine: { flex: 30 }, neck: { flex: 15 } },
  { hipR: { flex: 118 }, kneeR: 120, hipL: { flex: 40 }, kneeL: 0, ankleL: -30, ankleR: -20 },
  both({ shoulder: { flex: 62, abd: 12 }, elbow: 62 }),
);
const singleLegStretch: Clip = {
  duration: 2.4,
  view: 'side',
  props: MAT,
  keys: [
    key(0, 'Switch legs, shoulders lifted', legStretch),
    key(0.5, undefined, mirror(legStretch)),
  ],
};

const bridgeTop = deepMerge(
  { root: { pitch: -115 } },
  legs(-115, -115, 8),
  both({ shoulder: { flex: -25, abd: 14 } }),
);
const shoulderBridge: Clip = {
  duration: 4,
  view: 'side',
  plant: 'footL',
  hero: 0.45,
  props: MAT,
  keys: [
    key(0, 'Kick the leg up, hips level', bridgeTop),
    key(0.4, 'Lower the leg with control', bridgeTop, {
      hipR: { flex: 65 },
      kneeR: 0,
      ankleR: -30,
    }),
    key(0.56, undefined, bridgeTop, { hipR: { flex: 65 }, kneeR: 0, ankleR: -30 }),
  ],
};

const sideLying = deepMerge(SIDE_LYING, both({ hip: { flex: 12 }, ankle: -10 }), {
  shoulderR: { flex: 178 },
  elbowR: 30,
  shoulderL: { flex: 78 },
  elbowL: 70,
});
const sideLegLift: Clip = {
  duration: 3,
  view: 'front',
  hero: 0.5,
  props: MAT,
  keys: [
    key(0, 'Lift the top leg', sideLying),
    key(0.42, 'Lower with control', sideLying, { hipL: { flex: 12, abd: 44 } }),
    key(0.56, undefined, sideLying, { hipL: { flex: 12, abd: 44 } }),
  ],
};

const swim = deepMerge(
  PRONE,
  { spine: { flex: -12 }, neck: { flex: -10 } },
  proneLegs,
  { shoulderR: { flex: 192, abd: 12 }, shoulderL: { flex: 164, abd: 12 }, hipL: { flex: -14 } },
  both({ elbow: 2 }),
);
const swimming: Clip = {
  duration: 1.2,
  view: 'side',
  interpolation: 'spline',
  props: MAT,
  keys: [key(0, 'Flutter opposite arm and leg', swim), key(0.5, undefined, mirror(swim))],
};

const clam = deepMerge(SIDE_LYING, both({ hip: { flex: 45 }, knee: 90, ankle: 0 }), {
  shoulderR: { flex: 178 },
  elbowR: 30,
  shoulderL: { abd: 12 },
  elbowL: 30,
});
const clamshell: Clip = {
  duration: 3,
  view: 'front',
  hero: 0.5,
  props: MAT,
  keys: [
    key(0, 'Open the top knee, feet together', clam),
    key(0.42, 'Close slowly', clam, { hipL: { flex: 45, abd: 34, rot: 26 } }),
    key(0.56, undefined, clam, { hipL: { flex: 45, abd: 34, rot: 26 } }),
  ],
};

// ─── Mobility ──────────────────────────────────────────────────────────────
const halfKneel = (pitch: number, backThigh: number, frontThigh: number, frontShin: number) =>
  deepMerge(
    { root: { pitch } },
    leg('R', pitch, backThigh, 90, 180),
    leg('L', pitch, frontThigh, frontShin),
  );

const hipFlexorStretch: Clip = {
  duration: 5,
  view: 'side',
  plant: 'none',
  hero: 0.5,
  props: MAT,
  keys: [
    key(
      0,
      'Tuck the pelvis under',
      halfKneel(0, 8, -90, 0),
      both({ shoulder: { abd: 10 }, elbow: 30 }),
    ),
    key(0.45, 'Shift forward, reach up', halfKneel(-8, 24, -80, 15), {
      spine: { side: -8 },
      shoulderR: { flex: 172 },
      elbowR: 4,
      shoulderL: { abd: 25 },
      elbowL: 90,
    }),
    key(0.62, undefined, halfKneel(-8, 24, -80, 15), {
      spine: { side: -8 },
      shoulderR: { flex: 172 },
      elbowR: 4,
      shoulderL: { abd: 25 },
      elbowL: 90,
    }),
  ],
};

const book = deepMerge(
  SIDE_LYING,
  both({ hip: { flex: 90 }, knee: 90, shoulder: { flex: 90 }, elbow: 0 }),
);
const openBook: Clip = {
  duration: 5,
  view: 'front',
  hero: 0.5,
  props: MAT,
  keys: [
    key(0, 'Open the top arm, eyes follow', book),
    key(0.45, 'Close the book', book, {
      spine: { twist: 50 },
      neck: { turn: 40 },
      shoulderL: { flex: 90, abd: 95 },
    }),
    key(0.62, undefined, book, {
      spine: { twist: 50 },
      neck: { turn: 40 },
      shoulderL: { flex: 90, abd: 95 },
    }),
  ],
};

const wgsBase = deepMerge(
  { root: { pitch: 35 } },
  leg('L', 35, -80, 20),
  leg('R', 35, 60, 60, 90),
  arm('R', 35, 0, 0, { abd: -6 }),
);
const worldsGreatestStretch: Clip = {
  duration: 6,
  view: 'angle',
  plant: 'footL',
  hero: 0.5,
  keys: [
    key(0, 'Elbow to instep', wgsBase, { shoulderL: { flex: 50 }, elbowL: 95 }),
    key(0.45, 'Rotate and reach to the sky', wgsBase, {
      spine: { twist: 50 },
      neck: { turn: 35 },
      shoulderL: { flex: 30, abd: 95 },
      elbowL: 4,
    }),
    key(0.62, undefined, wgsBase, {
      spine: { twist: 50 },
      neck: { turn: 35 },
      shoulderL: { flex: 30, abd: 95 },
      elbowL: 4,
    }),
  ],
};

const strapHold = both({ shoulder: { flex: 70, abd: 10 }, elbow: 45 });
const hamstringBandStretch: Clip = {
  duration: 6,
  view: 'side',
  hero: 0.5,
  props: [
    { kind: 'mat' },
    { kind: 'band', from: 'handL', to: 'toeR' },
    { kind: 'band', from: 'handR', to: 'toeR' },
  ],
  keys: [
    key(0, 'Draw the straight leg toward you', SUPINE, strapHold, {
      hipR: { flex: 58 },
      ankleR: 15,
    }),
    key(0.45, 'Breathe and relax into it', SUPINE, strapHold, { hipR: { flex: 84 }, ankleR: 20 }),
    key(0.65, undefined, SUPINE, strapHold, { hipR: { flex: 84 }, ankleR: 20 }),
  ],
};

const shoulderCircles: Clip = {
  duration: 2.4,
  view: 'angle',
  interpolation: 'spline',
  hero: 0,
  keys: [
    key(0, 'Draw slow circles', both({ shoulder: { flex: 18, abd: 80 }, elbow: 2 })),
    key(0.25, undefined, both({ shoulder: { abd: 96 }, elbow: 2 })),
    key(0.5, undefined, both({ shoulder: { flex: -18, abd: 80 }, elbow: 2 })),
    key(0.75, undefined, both({ shoulder: { abd: 64 }, elbow: 2 })),
  ],
};

const seatedHands = arms(-15, 32, 32, { abd: 16 });
const ninetyA = deepMerge(
  { root: { pitch: -15 } },
  seatedHands,
  { hipR: { flex: 85, abd: 40, rot: 80 }, kneeR: 90, ankleR: 0 },
  { hipL: { flex: 45, abd: 55, rot: -70 }, kneeL: 90, ankleL: -20 },
);
const ninetyMid = deepMerge(
  { root: { pitch: -15 } },
  seatedHands,
  both({ hip: { flex: 72, abd: 18 }, knee: 105, ankle: 10 }),
);
const hip9090: Clip = {
  duration: 6,
  view: 'angle',
  plant: 'none',
  hero: 0,
  props: MAT,
  keys: [
    key(0, 'Sit tall over both hips', ninetyA),
    key(0.25, 'Windshield-wiper the knees across', ninetyMid),
    key(0.5, 'Sit tall over both hips', mirror(ninetyA)),
    key(0.75, 'Windshield-wiper the knees across', ninetyMid),
  ],
};

const ankleRocks: Clip = {
  duration: 3,
  view: 'side',
  plant: 'footL',
  hero: 0.5,
  props: MAT,
  keys: [
    key(
      0,
      'Drive the knee over the toes',
      halfKneel(0, 8, -90, 0),
      arm('L', 0, -40, -70),
      arm('R', 0, -40, -70),
    ),
    key(
      0.45,
      'Heel stays down',
      halfKneel(4, 14, -82, 32),
      arm('L', 4, -50, -80),
      arm('R', 4, -50, -80),
    ),
    key(0.58, undefined, halfKneel(4, 14, -82, 32), arm('L', 4, -50, -80), arm('R', 4, -50, -80)),
  ],
};

export const MINDBODY_CLIPS: Record<string, Clip> = {
  'mountain-pose': mountainPose,
  'downward-dog': downwardDog,
  'childs-pose': childsPose,
  'warrior-two': warriorTwo,
  'chair-pose': chairPose,
  'tree-pose': treePose,
  cobra,
  'seated-forward-fold': seatedForwardFold,
  'pigeon-pose': pigeonPose,
  'cat-cow': catCow,
  savasana,
  'the-hundred': theHundred,
  'roll-up': rollUp,
  'single-leg-stretch': singleLegStretch,
  'shoulder-bridge': shoulderBridge,
  'side-leg-lift': sideLegLift,
  swimming,
  clamshell,
  'hip-flexor-stretch': hipFlexorStretch,
  'open-book': openBook,
  'worlds-greatest-stretch': worldsGreatestStretch,
  'hamstring-band-stretch': hamstringBandStretch,
  'shoulder-circles': shoulderCircles,
  'hip-90-90': hip9090,
  'ankle-rocks': ankleRocks,
};
