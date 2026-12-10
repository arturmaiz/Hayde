import type { Clip, Pose } from '../model/pose.types';
import {
  alternating,
  arms,
  both,
  deepMerge,
  gait,
  key,
  leg,
  legs,
  mirror,
  STAND,
} from './builders';
import { plankBody } from './strength.clips';

// ─── Gait ───────────────────────────────────────────────────────────────────
function walkKeys(): Clip['keys'] {
  const contact = deepMerge(
    { root: { pitch: 3 } },
    leg('R', 3, -24, -20, 0),
    leg('L', 3, 14, 34, 22),
    { shoulderR: { flex: -18, abd: 6 }, shoulderL: { flex: 24, abd: 6 } },
    both({ elbow: 18 }),
  );
  const passing = deepMerge(
    { root: { pitch: 3 } },
    leg('R', 3, 0, 6),
    leg('L', 3, -24, 32, 0),
    both({ shoulder: { abd: 6 }, elbow: 18 }),
  );
  return gait(contact, passing, 'Heel, roll, push off');
}

function runKeys(lean: number, stride: number, label: string): Clip['keys'] {
  const s = (n: number) => n * stride;
  const contact: Pose = deepMerge(
    { root: { pitch: lean } },
    leg('R', lean, s(-28), s(-12), 0),
    leg('L', lean, s(22), s(105), 40),
    { shoulderR: { flex: s(-38), abd: 8 }, shoulderL: { flex: s(48), abd: 8 } },
    both({ elbow: 88 }),
  );
  const flight: Pose = deepMerge(
    { root: { pitch: lean, lift: 0.07 * stride } },
    leg('R', lean, s(28), s(70), 40),
    leg('L', lean, s(-55), s(10), 0),
    { shoulderR: { flex: s(30), abd: 8 }, shoulderL: { flex: s(-30), abd: 8 } },
    both({ elbow: 88 }),
  );
  return gait(contact, flight, label);
}

const run = (duration: number, lean: number, stride: number, label: string): Clip => ({
  duration,
  view: 'side',
  plant: 'none',
  interpolation: 'spline',
  hero: 0,
  keys: runKeys(lean, stride, label),
});

const briskWalk: Clip = {
  duration: 1.15,
  view: 'side',
  plant: 'none',
  interpolation: 'spline',
  hero: 0,
  keys: walkKeys(),
};

const kneeDrive = (hip: number, knee: number, lift: number): Pose =>
  deepMerge(
    { root: { lift } },
    { hipR: { flex: hip }, kneeR: knee, ankleR: -10, ankleL: -18 },
    { shoulderL: { flex: 60, abd: 8 }, shoulderR: { flex: -30, abd: 8 } },
    both({ elbow: 90 }),
  );

const highKnees: Clip = {
  duration: 0.75,
  view: 'angle',
  plant: 'none',
  interpolation: 'spline',
  keys: alternating(kneeDrive(95, 105, 0.05), ['Drive knees to hip height', undefined]),
};

const marching: Clip = {
  duration: 2,
  view: 'angle',
  plant: 'none',
  hero: 0,
  keys: [
    key(0, 'Lift, lower, switch', kneeDrive(68, 78, 0)),
    key(0.25, undefined, STAND),
    key(0.5, undefined, mirror(kneeDrive(68, 78, 0))),
    key(0.75, undefined, STAND),
  ],
};

const aSkip: Clip = {
  duration: 1,
  view: 'side',
  plant: 'none',
  interpolation: 'spline',
  keys: alternating(deepMerge(kneeDrive(90, 100, 0.08), { ankleR: 15, root: { pitch: 4 } }), [
    'Knee up, toes up, quick contact',
    undefined,
  ]),
};

// ─── Jumps ──────────────────────────────────────────────────────────────────
const jumpingJack: Clip = {
  duration: 1.2,
  view: 'front',
  plant: 'none',
  interpolation: 'spline',
  hero: 0.5,
  keys: [
    key(0, 'Jump out, arms up', STAND, both({ ankle: -8 })),
    key(
      0.25,
      undefined,
      { root: { lift: 0.1 } },
      both({ hip: { abd: 10 }, ankle: -25, shoulder: { abd: 95 }, elbow: 8 }),
    ),
    key(
      0.5,
      'Jump in, arms down',
      both({ hip: { abd: 18 }, ankle: -6, shoulder: { abd: 168 }, elbow: 6 }),
    ),
    key(
      0.75,
      undefined,
      { root: { lift: 0.1 } },
      both({ hip: { abd: 10 }, ankle: -25, shoulder: { abd: 95 }, elbow: 8 }),
    ),
  ],
};

const stepJackOut: Pose = deepMerge(
  { hipR: { abd: 24 }, root: { roll: 4 } },
  both({ shoulder: { abd: 165 }, elbow: 6 }),
);
const stepJack: Clip = {
  duration: 2.2,
  view: 'front',
  plant: 'none',
  hero: 0.25,
  keys: [
    key(0, 'Step out, arms up', STAND),
    key(0.25, 'Step in', stepJackOut),
    key(0.5, 'Other side', STAND),
    key(0.75, 'Step in', mirror(stepJackOut)),
  ],
};

const squatJump: Clip = {
  duration: 2,
  view: 'side',
  plant: 'none',
  hero: 0.55,
  keys: [
    key(0, 'Load the hips', STAND),
    key(0.3, 'Explode up', { root: { pitch: 38 } }, legs(38, -82, 26), arms(38, 42, 30)),
    key(
      0.55,
      'Land softly',
      { root: { lift: 0.28 } },
      both({ ankle: -32, shoulder: { flex: 165, abd: 10 }, elbow: 6 }),
    ),
    key(0.75, undefined, { root: { pitch: 22 } }, legs(22, -48, 18), arms(22, 10, -10)),
  ],
};

const crouch = deepMerge({ root: { pitch: 62 } }, legs(62, -95, 42), arms(62, 2, 2, { abd: 10 }));
const burpee: Clip = {
  duration: 3.4,
  view: 'side',
  plant: 'none',
  hero: 0.36,
  props: [{ kind: 'mat' }],
  keys: [
    key(0, 'Squat, hands down', STAND),
    key(0.18, 'Jump feet back', crouch),
    key(0.36, 'Jump feet in', plankBody(72), arms(72, 0, 0, { abd: 10 })),
    key(0.52, 'Jump and reach', crouch),
    key(
      0.7,
      undefined,
      { root: { lift: 0.26 } },
      both({ ankle: -30, shoulder: { flex: 172, abd: 10 }, elbow: 4 }),
    ),
    key(0.85, undefined, STAND),
  ],
};

const climber = deepMerge(plankBody(70), arms(70, 0, 0, { abd: 8 }), leg('R', 70, -32, 72, 90));
const mountainClimber: Clip = {
  duration: 0.9,
  view: 'side',
  plant: 'hands',
  interpolation: 'spline',
  props: [{ kind: 'mat' }],
  keys: alternating(climber, ['Drive knees, hips low', undefined]),
};

export const CONDITIONING_CLIPS: Record<string, Clip> = {
  'jumping-jack': jumpingJack,
  'step-jack': stepJack,
  'mountain-climber': mountainClimber,
  'squat-jump': squatJump,
  burpee,
  'high-knees': highKnees,
  marching,
  'brisk-walk': briskWalk,
  'easy-run': run(0.78, 8, 1, 'Relaxed shoulders, quick light steps'),
  'tempo-run': run(0.68, 10, 1.1, 'Comfortably hard, steady rhythm'),
  'interval-run': run(0.58, 13, 1.25, 'Fast and tall, drive the arms'),
  'a-skip': aSkip,
};
