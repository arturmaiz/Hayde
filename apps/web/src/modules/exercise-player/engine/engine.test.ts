import { describe, expect, it } from 'vitest';

import { mirror } from '../clips/builders';
import type { Clip } from '../model/pose.types';
import { RIG } from '../model/rig.constants';
import { length, sub } from './math';
import { flattenPose, sampleClip } from './sampleClip';
import { lowestSurface, solveRig } from './solveRig';

describe('flattenPose', () => {
  it('turns nested joints into channels', () => {
    expect(flattenPose({ hipL: { flex: 90, abd: 10 }, kneeL: 45 })).toEqual({
      'hipL.flex': 90,
      'hipL.abd': 10,
      kneeL: 45,
    });
  });
});

describe('sampleClip', () => {
  const clip: Clip = {
    duration: 2,
    keys: [
      { at: 0, pose: { kneeL: 0 }, label: 'Down' },
      { at: 0.5, pose: { kneeL: 100 }, label: 'Up' },
    ],
  };

  it('hits keys exactly and eases between them', () => {
    expect(sampleClip(clip, 0).channels.kneeL).toBeCloseTo(0);
    expect(sampleClip(clip, 0.5).channels.kneeL).toBeCloseTo(100);
    expect(sampleClip(clip, 0.25).channels.kneeL).toBeCloseTo(50);
    expect(sampleClip(clip, 0.1).channels.kneeL!).toBeLessThan(20); // ease-in
  });

  it('loops back to the first key and reports the active phase', () => {
    expect(sampleClip(clip, 0.75).channels.kneeL).toBeCloseTo(50);
    expect(sampleClip(clip, 1.25).channels.kneeL).toBeCloseTo(50);
    expect(sampleClip(clip, 0.2).label).toBe('Down');
    expect(sampleClip(clip, 0.7).label).toBe('Up');
  });
});

describe('solveRig', () => {
  it('stands a neutral figure on the floor at a realistic height', () => {
    const frame = solveRig({});
    expect(lowestSurface(frame)).toBeCloseTo(0, 5);
    const top = frame.points.head[1] + 0.105;
    expect(top).toBeGreaterThan(1.65);
    expect(top).toBeLessThan(1.9);
  });

  it('keeps bone lengths constant whatever the pose', () => {
    const frame = solveRig(
      flattenPose({ hipL: { flex: 80, abd: 30, rot: 40 }, kneeL: 120, root: { pitch: 40 } }),
    );
    const thigh = length(sub(frame.points.kneeL, frame.points.pelvis));
    expect(thigh).toBeGreaterThan(RIG.thigh - 0.05);
    expect(length(sub(frame.points.ankleL, frame.points.kneeL))).toBeCloseTo(RIG.shin, 5);
  });

  it('flexes limbs forward (+z) and abducts them outward', () => {
    const forward = solveRig(flattenPose({ shoulderR: { flex: 90 } }));
    expect(forward.points.handR[2]).toBeGreaterThan(0.5);
    const out = solveRig(flattenPose({ shoulderR: { abd: 90 }, shoulderL: { abd: 90 } }));
    expect(out.points.handR[0]).toBeLessThan(-0.6); // the right side is −x
    expect(out.points.handL[0]).toBeGreaterThan(0.6);
  });

  it('keeps planted feet in place while the hips move', () => {
    const squat = solveRig(
      flattenPose({
        root: { pitch: 40 },
        hipL: { flex: 130 },
        hipR: { flex: 130 },
        kneeL: 120,
        kneeR: 120,
        ankleL: 30,
        ankleR: 30,
      }),
    );
    const mid = (squat.points.ankleL[2] + squat.points.ankleR[2]) / 2;
    expect(mid).toBeCloseTo(0, 5);
    expect(squat.points.pelvis[2]).toBeLessThan(-0.15); // hips travel back
  });

  it('pins an anchored contact at the requested height', () => {
    const frame = solveRig(flattenPose({ shoulderR: { abd: 170 } }), {
      anchor: { kind: 'contact', point: 'handR', y: 2.2 },
    });
    expect(frame.points.handR[1] - 0.04).toBeCloseTo(2.2, 5);
  });
});

describe('mirror', () => {
  it('swaps sides and flips sideways motion', () => {
    expect(mirror({ hipL: { flex: 30 }, kneeR: 10, spine: { twist: 20 } })).toEqual({
      hipR: { flex: 30 },
      kneeL: 10,
      spine: { twist: -20, side: -0 },
    });
  });
});
