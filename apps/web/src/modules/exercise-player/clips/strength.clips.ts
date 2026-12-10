import type { Clip } from '../model/pose.types';
import {
  arm,
  arms,
  ARMS_REST,
  both,
  breathing,
  deepMerge,
  gait,
  HOOK_LEGS,
  key,
  leg,
  legs,
  mirror,
  PRONE,
  STAND,
  SUPINE,
} from './builders';

// ─── Squat / lunge ──────────────────────────────────────────────────────────
const squatBottom = (pitch: number, thigh: number, shin: number) =>
  deepMerge(
    { root: { pitch }, neck: { flex: -pitch * 0.4 } },
    legs(pitch, thigh, shin, 0, { abd: 10, rot: 10 }),
  );

const bodyweightSquat: Clip = {
  duration: 3.4,
  view: 'angle',
  hero: 0.5,
  keys: [
    key(0, 'Sit back and down', STAND),
    key(0.46, 'Drive up through the whole foot', squatBottom(38, -92, 28), arms(38, -92, -92)),
    key(0.56, undefined, squatBottom(38, -92, 28), arms(38, -92, -92)),
  ],
};

const boxSquat: Clip = {
  duration: 3.6,
  view: 'side',
  hero: 0.5,
  props: [{ kind: 'box', at: [0, 0, -0.43], size: [0.46, 0.4, 0.36] }],
  keys: [
    key(0, 'Sit back to the box', STAND),
    key(0.46, 'Stand without rocking', squatBottom(30, -86, 12), arms(30, -90, -90)),
    key(0.58, undefined, squatBottom(30, -86, 12), arms(30, -90, -90)),
  ],
};

const gobletHold = (torso: number) => arms(torso, -12, -168, { abd: -12, rot: -40 });

const gobletSquat: Clip = {
  duration: 3.6,
  view: 'angle',
  hero: 0.5,
  props: [{ kind: 'goblet' }],
  keys: [
    key(0, 'Sit between your heels', STAND, gobletHold(0)),
    key(0.46, 'Drive the floor away', squatBottom(24, -95, 32), gobletHold(24)),
    key(0.56, undefined, squatBottom(24, -95, 32), gobletHold(24)),
  ],
};

const barOnBack = both({ shoulder: { abd: 72, rot: 88 }, elbow: 122 });

const backSquat: Clip = {
  duration: 3.8,
  view: 'angle',
  hero: 0.5,
  props: [{ kind: 'barbell' }],
  keys: [
    key(0, 'Brace, then sit down', STAND, barOnBack),
    key(0.46, 'Drive up, chest leads', squatBottom(42, -88, 30), barOnBack),
    key(0.56, undefined, squatBottom(42, -88, 30), barOnBack),
  ],
};

const reverseLunge: Clip = {
  duration: 3.6,
  view: 'side',
  plant: 'footL',
  hero: 0.5,
  keys: [
    key(0, 'Step back softly', STAND),
    key(
      0.46,
      'Drive through the front heel',
      { root: { pitch: 4 } },
      leg('L', 4, -88, 4),
      leg('R', 4, 18, 112, 62),
      ARMS_REST,
    ),
    key(
      0.56,
      undefined,
      { root: { pitch: 4 } },
      leg('L', 4, -88, 4),
      leg('R', 4, 18, 112, 62),
      ARMS_REST,
    ),
  ],
};

const stepUp: Clip = {
  duration: 3.6,
  view: 'side',
  plant: 'footR',
  anchor: { kind: 'contact', point: 'heelR', y: 0.33 },
  hero: 0.1,
  props: [{ kind: 'box', at: [0, 0, 0.04], size: [0.5, 0.33, 0.42] }],
  keys: [
    key(
      0,
      'Drive up through the box leg',
      { root: { pitch: 14 } },
      leg('R', 14, -74, 2),
      ARMS_REST,
    ),
    key(0.45, 'Lower with control', STAND, leg('L', 0, -32, 30, 10)),
    key(0.6, undefined, STAND, leg('L', 0, -32, 30, 10)),
  ],
};

const wallSit: Clip = {
  duration: 4.5,
  view: 'side',
  props: [{ kind: 'wall', z: -0.58 }],
  keys: breathing(deepMerge(legs(0, -90, 0), arms(0, -35, -75)), 'Hold — breathe steadily', 2),
};

// ─── Hinge ──────────────────────────────────────────────────────────────────
const bridgeDown = deepMerge(SUPINE, HOOK_LEGS, both({ shoulder: { abd: 14 } }));
const bridgeUp = deepMerge(
  { root: { pitch: -115 } },
  legs(-115, -115, 8),
  both({ shoulder: { flex: -25, abd: 14 } }),
);

const gluteBridge: Clip = {
  duration: 3.6,
  view: 'side',
  hero: 0.45,
  props: [{ kind: 'mat' }],
  keys: [
    key(0, 'Squeeze glutes and lift', bridgeDown),
    key(0.4, 'Lower with control', bridgeUp),
    key(0.56, undefined, bridgeUp),
  ],
};

const thrustArms = (pitch: number) => arms(pitch, pitch, pitch - 20, { abd: 14 });
const hipThrust: Clip = {
  duration: 3.6,
  view: 'side',
  hero: 0.45,
  anchor: { kind: 'contact', point: 'chest', y: 0.44 },
  props: [
    { kind: 'bench', at: [0, 0.42, -0.78], along: 'x', length: 1.1 },
    { kind: 'dumbbell', hand: 'both' },
  ],
  keys: [
    key(
      0,
      'Drive hips to the ceiling',
      { root: { pitch: -55 } },
      legs(-55, -125, -5),
      thrustArms(-55),
    ),
    key(0.4, 'Lower under control', { root: { pitch: -90 } }, legs(-90, -90, 0), thrustArms(-90)),
    key(0.55, undefined, { root: { pitch: -90 } }, legs(-90, -90, 0), thrustArms(-90)),
  ],
};

const hangArms = (pitch: number) => arms(pitch, 0, 0, { abd: 6 });

const romanianDeadlift: Clip = {
  duration: 3.8,
  view: 'side',
  hero: 0.5,
  props: [{ kind: 'dumbbells', grip: 'pronated' }],
  keys: [
    key(0, 'Push hips back', STAND, hangArms(0)),
    key(0.46, 'Squeeze glutes to stand', { root: { pitch: 72 } }, legs(72, -15, 0), hangArms(72)),
    key(0.56, undefined, { root: { pitch: 72 } }, legs(72, -15, 0), hangArms(72)),
  ],
};

const deadliftBottom = deepMerge(
  { root: { pitch: 58 }, neck: { flex: -25 } },
  legs(58, -62, 28, 0, { abd: 6 }),
  hangArms(58),
);
const barbellDeadlift: Clip = {
  duration: 3.8,
  view: 'side',
  hero: 0,
  props: [{ kind: 'barbell' }],
  keys: [
    key(0, 'Push the floor away', deadliftBottom),
    key(0.42, 'Lower with a flat back', STAND, hangArms(0)),
    key(0.56, undefined, STAND, hangArms(0)),
  ],
};

const kettlebellSwing: Clip = {
  duration: 1.7,
  view: 'side',
  hero: 0.5,
  props: [{ kind: 'kettlebell' }],
  keys: [
    key(0, 'Hike it back', { root: { pitch: 60 } }, legs(60, -22, 6), arms(60, 22, 22, { abd: 2 })),
    key(0.5, 'Snap the hips', { root: { pitch: -4 } }, arms(-4, -88, -88, { abd: 2 })),
  ],
};

// ─── Push ───────────────────────────────────────────────────────────────────
const plankBody = (pitch: number) => deepMerge({ root: { pitch } }, legs(pitch, pitch, pitch, 90));

const pushUp: Clip = {
  duration: 2.8,
  view: 'side',
  plant: 'hands',
  hero: 0,
  props: [{ kind: 'mat' }],
  keys: [
    key(0, 'Lower as one unit', plankBody(72), arms(72, 0, 0, { abd: 10 })),
    key(0.45, 'Press the floor away', plankBody(85), arms(85, 52, -4, { abd: 26 })),
    key(0.55, undefined, plankBody(85), arms(85, 52, -4, { abd: 26 })),
  ],
};

const inclinePushUp: Clip = {
  duration: 2.8,
  view: 'side',
  plant: 'hands',
  anchor: { kind: 'contact', point: 'handR', y: 0.45 },
  hero: 0,
  props: [{ kind: 'bench', at: [0, 0.45, 0.02], along: 'x', length: 1.1 }],
  keys: [
    key(0, 'Lower your chest to the edge', plankBody(42), arms(42, 0, 0, { abd: 10 })),
    key(0.45, 'Press away', plankBody(52), arms(52, 46, -4, { abd: 26 })),
    key(0.55, undefined, plankBody(52), arms(52, 46, -4, { abd: 26 })),
  ],
};

const benchLegs = legs(-90, -84, 0);
const pressTop = both({ shoulder: { flex: 90, abd: 6 }, elbow: 0 });
const benchPress: Clip = {
  duration: 3.2,
  view: 'angle',
  anchor: { kind: 'contact', point: 'chest', y: 0.45 },
  hero: 0,
  props: [
    { kind: 'bench', at: [0, 0.45, -0.82], along: 'z', length: 1.2 },
    { kind: 'dumbbells', grip: 'pronated' },
  ],
  keys: [
    key(0, 'Lower to mid-chest', SUPINE, benchLegs, pressTop),
    key(
      0.45,
      'Press up and slightly in',
      SUPINE,
      benchLegs,
      both({ shoulder: { flex: -12, abd: 72 }, elbow: 92 }),
    ),
    key(0.55, undefined, SUPINE, benchLegs, both({ shoulder: { flex: -12, abd: 72 }, elbow: 92 })),
  ],
};

const floorPress: Clip = {
  duration: 3,
  view: 'angle',
  hero: 0,
  props: [{ kind: 'dumbbells', grip: 'pronated' }, { kind: 'mat' }],
  keys: [
    key(0, 'Lower until elbows touch', SUPINE, HOOK_LEGS, pressTop),
    key(0.45, 'Press up', SUPINE, HOOK_LEGS, both({ shoulder: { flex: 0, abd: 52 }, elbow: 92 })),
    key(0.55, undefined, SUPINE, HOOK_LEGS, both({ shoulder: { flex: 0, abd: 52 }, elbow: 92 })),
  ],
};

const rackPosition = both({ shoulder: { flex: 12, abd: 78, rot: 88 }, elbow: 100 });
const overheadPress: Clip = {
  duration: 3,
  view: 'angle',
  hero: 0.5,
  props: [{ kind: 'dumbbells', grip: 'pronated' }],
  keys: [
    key(0, 'Press straight up', STAND, rackPosition),
    key(
      0.45,
      'Lower to your shoulders',
      STAND,
      both({ shoulder: { flex: 10, abd: 168, rot: 88 }, elbow: 6 }),
    ),
    key(0.56, undefined, STAND, both({ shoulder: { flex: 10, abd: 168, rot: 88 }, elbow: 6 })),
  ],
};

const staggered = deepMerge(
  { spine: { flex: 6 } },
  leg('L', 0, -22, -6),
  leg('R', 0, 12, 18, 0),
  arm('L', 6, -10, -30),
);
const landminePress: Clip = {
  duration: 3,
  view: 'angle',
  hero: 0.5,
  props: [{ kind: 'landmine', pivot: [0.15, 0.03, 1.75], hand: 'R' }],
  keys: [
    key(0, 'Press up and forward', staggered, {
      shoulderR: { flex: 32, abd: 28, rot: -20 },
      elbowR: 128,
    }),
    key(0.45, 'Lower to your shoulder', staggered, { shoulderR: { flex: 118, abd: 8 }, elbowR: 6 }),
    key(0.56, undefined, staggered, { shoulderR: { flex: 118, abd: 8 }, elbowR: 6 }),
  ],
};

const lateralRaise: Clip = {
  duration: 3,
  view: 'front',
  hero: 0.5,
  props: [{ kind: 'dumbbells', grip: 'neutral' }],
  keys: [
    key(0, 'Raise out to the sides', STAND, both({ shoulder: { flex: 10, abd: 10 }, elbow: 14 })),
    key(0.45, 'Lower slowly', STAND, both({ shoulder: { flex: 10, abd: 86 }, elbow: 14 })),
    key(0.55, undefined, STAND, both({ shoulder: { flex: 10, abd: 86 }, elbow: 14 })),
  ],
};

const skullCrusher: Clip = {
  duration: 3,
  view: 'side',
  hero: 0.5,
  props: [{ kind: 'dumbbells', grip: 'neutral' }, { kind: 'mat' }],
  keys: [
    key(
      0,
      'Bend only at the elbows',
      SUPINE,
      HOOK_LEGS,
      both({ shoulder: { flex: 100, abd: 6 }, elbow: 0 }),
    ),
    key(
      0.45,
      'Extend fully',
      SUPINE,
      HOOK_LEGS,
      both({ shoulder: { flex: 100, abd: 6 }, elbow: 112 }),
    ),
    key(0.55, undefined, SUPINE, HOOK_LEGS, both({ shoulder: { flex: 100, abd: 6 }, elbow: 112 })),
  ],
};

// ─── Pull ───────────────────────────────────────────────────────────────────
const rowHinge = deepMerge({ root: { pitch: 50 }, neck: { flex: -20 } }, legs(50, -20, 6));
const bentOverRow: Clip = {
  duration: 2.8,
  view: 'side',
  hero: 0.5,
  props: [{ kind: 'dumbbells', grip: 'neutral' }],
  keys: [
    key(0, 'Pull elbows to your hips', rowHinge, arms(50, 0, 0, { abd: 8 })),
    key(0.45, 'Lower with control', rowHinge, arms(50, 76, -4, { abd: 14 })),
    key(0.56, undefined, rowHinge, arms(50, 76, -4, { abd: 14 })),
  ],
};

const bandAnchor = [0, 1.02, 1.25] as const;
const bandRow: Clip = {
  duration: 2.8,
  view: 'angle',
  hero: 0.5,
  props: [
    { kind: 'band', from: bandAnchor, to: 'handL' },
    { kind: 'band', from: bandAnchor, to: 'handR' },
  ],
  keys: [
    key(0, 'Squeeze shoulder blades together', STAND, arms(0, -82, -82, { abd: 6 })),
    key(0.45, 'Return slowly', STAND, arms(0, 18, -84, { abd: 12 })),
    key(0.56, undefined, STAND, arms(0, 18, -84, { abd: 12 })),
  ],
};

const bandPullApart: Clip = {
  duration: 2.6,
  view: 'angle',
  hero: 0.5,
  props: [{ kind: 'band', from: 'handL', to: 'handR' }],
  keys: [
    key(0, 'Pull the band apart', STAND, both({ shoulder: { flex: 88, abd: 4 }, elbow: 4 })),
    key(0.45, 'Return with control', STAND, both({ shoulder: { flex: 88, abd: 82 }, elbow: 4 })),
    key(0.56, undefined, STAND, both({ shoulder: { flex: 88, abd: 82 }, elbow: 4 })),
  ],
};

const hangLegs = deepMerge(both({ hip: { flex: 8 }, knee: 35, ankle: -25 }));
const pullUp: Clip = {
  duration: 3.2,
  view: 'angle',
  plant: 'hands',
  anchor: { kind: 'contact', point: 'handR', y: 2.18 },
  hero: 0.5,
  props: [{ kind: 'bar', y: 2.22, z: 0 }],
  keys: [
    key(
      0,
      'Pull elbows down to your ribs',
      hangLegs,
      both({ shoulder: { flex: 8, abd: 165, rot: 88 }, elbow: 4 }),
    ),
    key(
      0.45,
      'Lower all the way',
      hangLegs,
      { neck: { flex: -12 }, spine: { flex: -6 } },
      both({ shoulder: { flex: 8, abd: 74, rot: 88 }, elbow: 112 }),
    ),
    key(
      0.56,
      undefined,
      hangLegs,
      { neck: { flex: -12 }, spine: { flex: -6 } },
      both({ shoulder: { flex: 8, abd: 74, rot: 88 }, elbow: 112 }),
    ),
  ],
};

const bicepsCurl: Clip = {
  duration: 2.8,
  view: 'angle',
  hero: 0.5,
  props: [{ kind: 'dumbbells', grip: 'pronated' }],
  keys: [
    key(0, 'Curl without swinging', STAND, both({ shoulder: { abd: 8 }, elbow: 8 })),
    key(0.45, 'Lower all the way', STAND, both({ shoulder: { flex: 10, abd: 8 }, elbow: 138 })),
    key(0.55, undefined, STAND, both({ shoulder: { flex: 10, abd: 8 }, elbow: 138 })),
  ],
};

// ─── Core & carry ──────────────────────────────────────────────────────────
const plank: Clip = {
  duration: 4.5,
  view: 'side',
  plant: 'none',
  props: [{ kind: 'mat' }],
  keys: breathing(deepMerge(plankBody(82), arms(82, 0, -90, { abd: 6 })), 'Brace and breathe', -2),
};

const sidePlankBase = deepMerge(
  { root: { roll: 76 } },
  { shoulderR: { abd: 76 }, elbowR: 90 },
  both({ ankle: 0 }),
);
const sidePlank: Clip = {
  duration: 4.5,
  view: 'front',
  plant: 'none',
  hero: 0.5,
  props: [{ kind: 'mat' }],
  keys: [
    key(0, 'Lift hips — straight line', sidePlankBase, { shoulderL: { abd: 15 }, elbowL: 80 }),
    key(0.45, 'Reach long and breathe', sidePlankBase, { shoulderL: { abd: 172 }, elbowL: 4 }),
    key(0.6, undefined, sidePlankBase, { shoulderL: { abd: 172 }, elbowL: 4 }),
  ],
};

const tableTop = deepMerge(
  SUPINE,
  both({ hip: { flex: 90 }, knee: 90, shoulder: { flex: 90 }, elbow: 0 }),
);
const deadBugReach = deepMerge(tableTop, { shoulderR: { flex: 175 }, hipL: { flex: 6 }, kneeL: 0 });
const deadBug: Clip = {
  duration: 4,
  view: 'angle',
  hero: 0.25,
  props: [{ kind: 'mat' }],
  keys: [
    key(0, 'Reach opposite arm and leg long', tableTop),
    key(0.25, 'Return without arching', deadBugReach),
    key(0.5, 'Switch sides', tableTop),
    key(0.75, 'Return without arching', mirror(deadBugReach)),
  ],
};

const quadruped = deepMerge(PRONE, legs(90, 0, 90, 180), arms(90, 0, 0));
const birdDogReach = deepMerge(quadruped, { shoulderR: { flex: 178 } }, leg('L', 90, 90, 90, 180));
const birdDog: Clip = {
  duration: 4,
  view: 'side',
  hero: 0.25,
  props: [{ kind: 'mat' }],
  keys: [
    key(0, 'Reach long, hips level', quadruped),
    key(0.25, 'Return slowly', birdDogReach),
    key(0.5, 'Switch sides', quadruped),
    key(0.75, 'Return slowly', mirror(birdDogReach)),
  ],
};

const handsBehindHead = both({ shoulder: { flex: 150, abd: 55 }, elbow: 125 });
const crunch: Clip = {
  duration: 2.8,
  view: 'side',
  hero: 0.5,
  props: [{ kind: 'mat' }],
  keys: [
    key(0, 'Curl your ribs toward your hips', SUPINE, HOOK_LEGS, handsBehindHead),
    key(0.45, 'Lower slowly', SUPINE, HOOK_LEGS, handsBehindHead, {
      spine: { flex: 36 },
      neck: { flex: 12 },
    }),
    key(0.55, undefined, SUPINE, HOOK_LEGS, handsBehindHead, {
      spine: { flex: 36 },
      neck: { flex: 12 },
    }),
  ],
};

const carryArms = both({ shoulder: { abd: 12 }, elbow: 2 });
const farmerCarry: Clip = {
  duration: 1.3,
  view: 'angle',
  plant: 'none',
  interpolation: 'spline',
  props: [{ kind: 'dumbbells', grip: 'neutral' }],
  keys: gait(
    deepMerge(carryArms, leg('R', 0, -22, -18, 0), leg('L', 0, 14, 30, 20)),
    deepMerge(carryArms, leg('R', 0, 0, 6), leg('L', 0, -22, 30, 0)),
    'Walk tall, shoulders down',
  ),
};

const calfRaise: Clip = {
  duration: 2.6,
  view: 'side',
  hero: 0.5,
  keys: [
    key(0, 'Rise onto the balls of your feet', STAND),
    key(0.42, 'Lower slowly', STAND, both({ ankle: -34 })),
    key(0.6, undefined, STAND, both({ ankle: -34 })),
  ],
};

export const STRENGTH_CLIPS: Record<string, Clip> = {
  'bodyweight-squat': bodyweightSquat,
  'box-squat': boxSquat,
  'goblet-squat': gobletSquat,
  'barbell-back-squat': backSquat,
  'reverse-lunge': reverseLunge,
  'step-up': stepUp,
  'wall-sit': wallSit,
  'glute-bridge': gluteBridge,
  'hip-thrust': hipThrust,
  'romanian-deadlift': romanianDeadlift,
  'barbell-deadlift': barbellDeadlift,
  'kettlebell-swing': kettlebellSwing,
  'push-up': pushUp,
  'incline-push-up': inclinePushUp,
  'dumbbell-bench-press': benchPress,
  'floor-press': floorPress,
  'overhead-press': overheadPress,
  'landmine-press': landminePress,
  'lateral-raise': lateralRaise,
  'skull-crusher': skullCrusher,
  'bent-over-row': bentOverRow,
  'band-row': bandRow,
  'band-pull-apart': bandPullApart,
  'pull-up': pullUp,
  'biceps-curl': bicepsCurl,
  plank,
  'side-plank': sidePlank,
  'dead-bug': deadBug,
  'bird-dog': birdDog,
  crunch,
  'farmer-carry': farmerCarry,
  'calf-raise': calfRaise,
};

export { plankBody, quadruped };
