import type { Anchor, ContactPoint, Plant, PoseChannels } from '../model/pose.types';
import { CONTACT_RADIUS, RIG, type Segment } from '../model/rig.constants';
import { add, at, lerp3, type M3, mulAll, rotX, rotY, rotZ, type V3 } from './math';

/** World-space placement of one drawn segment. `rot` maps segment-local axes to world. */
export interface SegmentFrame {
  center: V3;
  rot: M3;
}

export interface RigFrame {
  segments: Record<Segment, SegmentFrame>;
  /** Surface-contact centres (also used to attach props). */
  points: Record<
    | ContactPoint
    | 'hipL'
    | 'hipR'
    | 'wristL'
    | 'wristR'
    | 'ankleL'
    | 'ankleR'
    | 'spineMid'
    | 'neckBase',
    V3
  >;
}

export interface Placement {
  anchor?: Anchor;
  plant?: Plant;
  /** Extra horizontal offset applied after planting (world x/z). */
  offset?: readonly [number, number];
}

const ch = (c: PoseChannels, key: string) => c[key] ?? 0;

/** Rotation of a ball joint from anatomical angles. `side` = +1 left, −1 right. */
function limb(c: PoseChannels, joint: string, side: 1 | -1): M3 {
  return mulAll(
    rotX(-ch(c, `${joint}.flex`)),
    rotZ(side * ch(c, `${joint}.abd`)),
    rotY(side * ch(c, `${joint}.rot`)),
  );
}

const RADIUS: Record<ContactPoint | 'hipL' | 'hipR', number> = {
  heelL: CONTACT_RADIUS.heel,
  heelR: CONTACT_RADIUS.heel,
  toeL: CONTACT_RADIUS.toe,
  toeR: CONTACT_RADIUS.toe,
  kneeL: CONTACT_RADIUS.knee,
  kneeR: CONTACT_RADIUS.knee,
  handL: CONTACT_RADIUS.hand,
  handR: CONTACT_RADIUS.hand,
  elbowL: CONTACT_RADIUS.elbow,
  elbowR: CONTACT_RADIUS.elbow,
  shoulderL: CONTACT_RADIUS.shoulder,
  shoulderR: CONTACT_RADIUS.shoulder,
  pelvis: 0.1,
  chest: 0.11,
  head: CONTACT_RADIUS.head,
  hipL: 0.075,
  hipR: 0.075,
};

/** Forward kinematics with the root at the origin (before placement). */
function forwardKinematics(c: PoseChannels) {
  const root: V3 = [0, 0, 0];
  const rRoot = mulAll(
    rotY(ch(c, 'root.yaw')),
    rotX(ch(c, 'root.pitch')),
    rotZ(ch(c, 'root.roll')),
  );

  const half = (k: string) => ch(c, k) / 2;
  const spineHalf = mulAll(
    rotX(half('spine.flex')),
    rotY(half('spine.twist')),
    rotZ(half('spine.side')),
  );
  const rLumbar = mulAll(rRoot, spineHalf);
  const spineMid = at(root, rLumbar, [0, RIG.abdomen, 0]);
  const rThorax = mulAll(rLumbar, spineHalf);
  const neckBase = at(spineMid, rThorax, [0, RIG.chest, 0]);
  const rNeck = mulAll(rThorax, rotX(ch(c, 'neck.flex')), rotY(ch(c, 'neck.turn')));
  const neckTop = at(neckBase, rNeck, [0, RIG.neck, 0]);
  const head = at(neckBase, rNeck, [0, RIG.headCenter, 0.01]);

  const arm = (side: 1 | -1, s: 'L' | 'R') => {
    const shoulder = at(spineMid, rThorax, [side * RIG.shoulderOffset.x, RIG.shoulderOffset.y, 0]);
    const rUpper = mulAll(rThorax, limb(c, `shoulder${s}`, side));
    const elbow = at(shoulder, rUpper, [0, -RIG.upperArm, 0]);
    const rFore = mulAll(rUpper, rotX(-ch(c, `elbow${s}`)));
    const wrist = at(elbow, rFore, [0, -RIG.forearm, 0]);
    const hand = at(wrist, rFore, [0, -RIG.hand / 2, 0]);
    return { shoulder, rUpper, elbow, rFore, wrist, hand };
  };

  const leg = (side: 1 | -1, s: 'L' | 'R') => {
    const hip = at(root, rRoot, [side * RIG.hipOffset.x, RIG.hipOffset.y, 0]);
    const rThigh = mulAll(rRoot, limb(c, `hip${s}`, side));
    const knee = at(hip, rThigh, [0, -RIG.thigh, 0]);
    const rShin = mulAll(rThigh, rotX(ch(c, `knee${s}`)));
    const ankle = at(knee, rShin, [0, -RIG.shin, 0]);
    const rFoot = mulAll(rShin, rotX(-ch(c, `ankle${s}`)));
    const heel = at(ankle, rFoot, [0, -RIG.footDrop, -RIG.heelBack]);
    const toe = at(ankle, rFoot, [0, -RIG.footDrop, RIG.toeForward]);
    return { hip, rThigh, knee, rShin, ankle, rFoot, heel, toe };
  };

  return {
    root,
    rRoot,
    rLumbar,
    rThorax,
    rNeck,
    spineMid,
    neckBase,
    neckTop,
    head,
    armL: arm(1, 'L'),
    armR: arm(-1, 'R'),
    legL: leg(1, 'L'),
    legR: leg(-1, 'R'),
  };
}

type Fk = ReturnType<typeof forwardKinematics>;

function contacts(fk: Fk): Record<ContactPoint | 'hipL' | 'hipR', V3> {
  return {
    heelL: fk.legL.heel,
    heelR: fk.legR.heel,
    toeL: fk.legL.toe,
    toeR: fk.legR.toe,
    kneeL: fk.legL.knee,
    kneeR: fk.legR.knee,
    hipL: fk.legL.hip,
    hipR: fk.legR.hip,
    handL: fk.armL.hand,
    handR: fk.armR.hand,
    elbowL: fk.armL.elbow,
    elbowR: fk.armR.elbow,
    shoulderL: fk.armL.shoulder,
    shoulderR: fk.armR.shoulder,
    pelvis: fk.root,
    chest: lerp3(fk.spineMid, fk.neckBase, 0.45),
    head: fk.head,
  };
}

function placementOffset(fk: Fk, c: PoseChannels, placement: Placement): V3 {
  const pts = contacts(fk);
  const anchor = placement.anchor ?? { kind: 'floor' };
  let y: number;
  if (anchor.kind === 'floor') {
    let min = Infinity;
    for (const [name, p] of Object.entries(pts)) {
      min = Math.min(min, p[1] - RADIUS[name as keyof typeof RADIUS]);
    }
    y = -min + Math.max(0, ch(c, 'root.lift'));
  } else {
    y = anchor.y - (pts[anchor.point][1] - RADIUS[anchor.point]) + Math.max(0, ch(c, 'root.lift'));
  }

  const plant = placement.plant ?? 'feet';
  const planted =
    plant === 'feet'
      ? lerp3(fk.legL.ankle, fk.legR.ankle, 0.5)
      : plant === 'hands'
        ? lerp3(fk.armL.hand, fk.armR.hand, 0.5)
        : plant === 'footL'
          ? fk.legL.ankle
          : plant === 'footR'
            ? fk.legR.ankle
            : ([0, 0, 0] as V3);
  const [ox, oz] = placement.offset ?? [0, 0];
  return [-planted[0] + ox, y, -planted[2] + oz];
}

/** Solves a pose into world-space segment frames, standing on (or anchored above) the floor. */
export function solveRig(c: PoseChannels, placement: Placement = {}): RigFrame {
  const fk = forwardKinematics(c);
  const o = placementOffset(fk, c, placement);
  const w = (p: V3): V3 => add(p, o);
  const mid = (a: V3, b: V3): V3 => w(lerp3(a, b, 0.5));
  const { armL, armR, legL, legR } = fk;

  const segments: Record<Segment, SegmentFrame> = {
    pelvis: { center: w(at(fk.root, fk.rRoot, [0, -0.02, 0])), rot: fk.rRoot },
    abdomen: { center: mid(fk.root, fk.spineMid), rot: fk.rLumbar },
    chest: { center: mid(fk.spineMid, fk.neckBase), rot: fk.rThorax },
    neck: { center: mid(fk.neckBase, fk.neckTop), rot: fk.rNeck },
    head: { center: w(fk.head), rot: fk.rNeck },
    deltL: { center: w(armL.shoulder), rot: armL.rUpper },
    deltR: { center: w(armR.shoulder), rot: armR.rUpper },
    upperArmL: { center: mid(armL.shoulder, armL.elbow), rot: armL.rUpper },
    upperArmR: { center: mid(armR.shoulder, armR.elbow), rot: armR.rUpper },
    forearmL: { center: mid(armL.elbow, armL.wrist), rot: armL.rFore },
    forearmR: { center: mid(armR.elbow, armR.wrist), rot: armR.rFore },
    handL: { center: w(armL.hand), rot: armL.rFore },
    handR: { center: w(armR.hand), rot: armR.rFore },
    thighL: { center: mid(legL.hip, legL.knee), rot: legL.rThigh },
    thighR: { center: mid(legR.hip, legR.knee), rot: legR.rThigh },
    shinL: { center: mid(legL.knee, legL.ankle), rot: legL.rShin },
    shinR: { center: mid(legR.knee, legR.ankle), rot: legR.rShin },
    footL: { center: mid(legL.heel, legL.toe), rot: legL.rFoot },
    footR: { center: mid(legR.heel, legR.toe), rot: legR.rFoot },
  };

  const pts = contacts(fk);
  const points = {} as RigFrame['points'];
  for (const [k, v] of Object.entries(pts)) points[k as keyof typeof pts] = w(v);
  points.wristL = w(armL.wrist);
  points.wristR = w(armR.wrist);
  points.ankleL = w(legL.ankle);
  points.ankleR = w(legR.ankle);
  points.spineMid = w(fk.spineMid);
  points.neckBase = w(fk.neckBase);

  return { segments, points };
}

/** Lowest body surface (for tests and floor checks). */
export function lowestSurface(frame: RigFrame): number {
  let min = Infinity;
  for (const [name, p] of Object.entries(frame.points)) {
    const r = RADIUS[name as keyof typeof RADIUS];
    if (r !== undefined) min = Math.min(min, p[1] - r);
  }
  return min;
}
