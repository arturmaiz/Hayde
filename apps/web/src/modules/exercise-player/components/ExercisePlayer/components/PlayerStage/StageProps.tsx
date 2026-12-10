import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import {
  CylinderGeometry,
  type Group,
  type Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from 'three';

import type { Bounds } from '../../../../engine/clipFrame';
import { lerp3, type V3 } from '../../../../engine/math';
import type { RigFrame } from '../../../../engine/solveRig';
import type { PropSpec } from '../../../../model/pose.types';
import type { FrameStore } from '../../playerClock';
import { alignAxis, quaternionFromM3, stretchBetween } from './stage.utils';
import type { StageColors } from './stageColors';

export interface StagePropsProps {
  props: readonly PropSpec[];
  frames: FrameStore;
  colors: StageColors;
  bounds: Bounds;
}

const unitCylinder = new CylinderGeometry(1, 1, 1, 12);
const handle = new CylinderGeometry(0.016, 0.016, 0.15, 10);
const bell = new CylinderGeometry(0.05, 0.05, 0.06, 8);
const plate = new CylinderGeometry(0.22, 0.22, 0.045, 28);
const kbBody = new SphereGeometry(0.095, 18, 14);
const kbHandle = new TorusGeometry(0.06, 0.012, 8, 18, Math.PI);

function point(frame: RigFrame, p: string | readonly number[]): V3 {
  return typeof p === 'string' ? frame.points[p as keyof RigFrame['points']] : (p as V3);
}

/** A dumbbell with its handle along local y. */
function Dumbbell({
  metal,
  plateMat,
}: {
  metal: MeshStandardMaterial;
  plateMat: MeshStandardMaterial;
}) {
  return (
    <group>
      <mesh geometry={handle} material={metal} />
      <mesh geometry={bell} material={plateMat} position={[0, 0.1, 0]} />
      <mesh geometry={bell} material={plateMat} position={[0, -0.1, 0]} />
    </group>
  );
}

/** Equipment the movement uses. Hand-held items follow the rig every frame. */
export function StageProps({ props, frames, colors, bounds }: StagePropsProps) {
  const mats = useMemo(
    () => ({
      metal: new MeshStandardMaterial({ color: colors.metal, roughness: 0.35, metalness: 0.7 }),
      plate: new MeshStandardMaterial({ color: colors.plate, roughness: 0.6, metalness: 0.2 }),
      band: new MeshStandardMaterial({ color: colors.band, roughness: 0.7 }),
      wood: new MeshStandardMaterial({ color: colors.wood, roughness: 0.75 }),
      mat: new MeshStandardMaterial({ color: colors.mat, roughness: 0.95 }),
      wall: new MeshStandardMaterial({
        color: colors.floor,
        roughness: 1,
        transparent: true,
        opacity: 0.55,
      }),
    }),
    [colors],
  );
  const dynamic = useRef<Map<number, Group | Mesh>>(new Map());

  useFrame(() => {
    const frame = frames.frame;
    if (!frame) return;
    const handsMid = lerp3(frame.points.handL, frame.points.handR, 0.5);
    props.forEach((spec, i) => {
      const obj = dynamic.current.get(i);
      if (!obj) return;
      switch (spec.kind) {
        case 'dumbbells': {
          const [left, right] = obj.children as Group[];
          for (const [g, s] of [
            [left, 'L'],
            [right, 'R'],
          ] as const) {
            if (!g) continue;
            const p = frame.points[`hand${s}`];
            g.position.set(p[0], p[1], p[2]);
            quaternionFromM3(frame.segments[`forearm${s}`].rot, g.quaternion);
          }
          break;
        }
        case 'dumbbell': {
          if (spec.hand === 'both')
            alignAxis(obj, handsMid, frame.points.handR, frame.points.handL);
          else {
            const p = frame.points[`hand${spec.hand}`];
            obj.position.set(p[0], p[1], p[2]);
            quaternionFromM3(frame.segments[`forearm${spec.hand}`].rot, obj.quaternion);
          }
          break;
        }
        case 'goblet':
          obj.position.set(handsMid[0], handsMid[1] - 0.09, handsMid[2] + 0.02);
          break;
        case 'kettlebell': {
          const elbows = lerp3(frame.points.elbowL, frame.points.elbowR, 0.5);
          alignAxis(obj, handsMid, elbows, handsMid);
          break;
        }
        case 'barbell':
          alignAxis(obj, handsMid, frame.points.handR, frame.points.handL);
          break;
        case 'landmine':
          stretchBetween(obj, spec.pivot as V3, frame.points[`hand${spec.hand}`]);
          break;
        case 'band':
          stretchBetween(obj, point(frame, spec.from), point(frame, spec.to));
          break;
      }
    });
  });

  const keep = (i: number) => (o: Group | Mesh | null) => {
    if (o) dynamic.current.set(i, o);
    else dynamic.current.delete(i);
  };

  return (
    <group>
      {props.map((spec, i) => {
        switch (spec.kind) {
          case 'dumbbells':
            return (
              <group key={i} ref={keep(i)}>
                {(['L', 'R'] as const).map((s) => (
                  <group key={s}>
                    <group
                      rotation={spec.grip === 'neutral' ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2]}
                    >
                      <Dumbbell metal={mats.metal} plateMat={mats.plate} />
                    </group>
                  </group>
                ))}
              </group>
            );
          case 'dumbbell':
            return (
              <group key={i} ref={keep(i)}>
                <group
                  rotation={
                    spec.hand === 'both'
                      ? [0, 0, 0]
                      : spec.grip === 'neutral'
                        ? [Math.PI / 2, 0, 0]
                        : [0, 0, Math.PI / 2]
                  }
                >
                  <Dumbbell metal={mats.metal} plateMat={mats.plate} />
                </group>
              </group>
            );
          case 'goblet':
            return (
              <group key={i} ref={keep(i)} scale={1.3}>
                <Dumbbell metal={mats.metal} plateMat={mats.plate} />
              </group>
            );
          case 'kettlebell':
            return (
              <group key={i} ref={keep(i)}>
                <mesh
                  geometry={kbHandle}
                  material={mats.metal}
                  rotation={[0, 0, Math.PI]}
                  position={[0, 0.02, 0]}
                />
                <mesh geometry={kbBody} material={mats.plate} position={[0, 0.13, 0]} />
              </group>
            );
          case 'barbell':
            return (
              <group key={i} ref={keep(i)}>
                <mesh geometry={unitCylinder} material={mats.metal} scale={[0.014, 2.0, 0.014]} />
                {[-0.82, 0.82].map((y) => (
                  <mesh key={y} geometry={plate} material={mats.plate} position={[0, y, 0]} />
                ))}
              </group>
            );
          case 'landmine':
            return (
              <group key={i}>
                <mesh
                  ref={keep(i)}
                  geometry={unitCylinder}
                  material={mats.metal}
                  scale-x={0.016}
                  scale-z={0.016}
                />
                <mesh
                  geometry={unitCylinder}
                  material={mats.plate}
                  position={spec.pivot}
                  scale={[0.07, 0.06, 0.07]}
                />
              </group>
            );
          case 'band':
            return (
              <group key={i}>
                <mesh
                  ref={keep(i)}
                  geometry={unitCylinder}
                  material={mats.band}
                  scale-x={0.009}
                  scale-z={0.009}
                />
                {typeof spec.from !== 'string' && spec.from[1] > 0.05 && (
                  <mesh
                    geometry={unitCylinder}
                    material={mats.metal}
                    position={[spec.from[0], spec.from[1] / 2, spec.from[2] + 0.03]}
                    scale={[0.025, spec.from[1] + 0.1, 0.025]}
                  />
                )}
              </group>
            );
          case 'box':
            return (
              <RoundedBox
                key={i}
                args={spec.size as [number, number, number]}
                radius={0.025}
                position={[spec.at[0], spec.size[1] / 2, spec.at[2]]}
                material={mats.wood}
              />
            );
          case 'bench': {
            const len = spec.length ?? 1.2;
            const alongX = spec.along === 'x';
            const top = spec.at[1];
            return (
              <group
                key={i}
                position={[spec.at[0], 0, spec.at[2]]}
                rotation={[0, alongX ? Math.PI / 2 : 0, 0]}
              >
                <RoundedBox
                  args={[0.32, 0.06, len]}
                  radius={0.02}
                  position={[0, top - 0.03, 0]}
                  material={mats.plate}
                />
                {[-len / 2 + 0.12, len / 2 - 0.12].map((z) => (
                  <mesh
                    key={z}
                    geometry={unitCylinder}
                    material={mats.metal}
                    position={[0, (top - 0.06) / 2, z]}
                    scale={[0.03, top - 0.06, 0.03]}
                  />
                ))}
              </group>
            );
          }
          case 'bar':
            return (
              <group key={i} position={[0, 0, spec.z]}>
                <mesh
                  geometry={unitCylinder}
                  material={mats.metal}
                  position={[0, spec.y, 0]}
                  rotation={[0, 0, Math.PI / 2]}
                  scale={[0.02, 1.5, 0.02]}
                />
                {[-0.75, 0.75].map((x) => (
                  <mesh
                    key={x}
                    geometry={unitCylinder}
                    material={mats.metal}
                    position={[x, spec.y / 2, 0]}
                    scale={[0.03, spec.y, 0.03]}
                  />
                ))}
              </group>
            );
          case 'wall':
            return (
              <mesh key={i} position={[bounds.center[0], 1.1, spec.z]} material={mats.wall}>
                <boxGeometry args={[2.2, 2.2, 0.04]} />
              </mesh>
            );
          case 'mat': {
            const dx = bounds.max[0] - bounds.min[0];
            const dz = bounds.max[2] - bounds.min[2];
            const alongX = dx > dz;
            const length = Math.max(1.85, (alongX ? dx : dz) + 0.3);
            return (
              <RoundedBox
                key={i}
                args={alongX ? [length, 0.012, 0.66] : [0.66, 0.012, length]}
                radius={0.005}
                position={[bounds.center[0], 0.006, bounds.center[2]]}
                material={mats.mat}
              />
            );
          }
        }
      })}
    </group>
  );
}
