import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Mesh, MeshStandardMaterial, SphereGeometry } from 'three';

import type { Emphasis } from '../../../../model/muscles.constants';
import { type Segment, SEGMENTS } from '../../../../model/rig.constants';
import type { FrameStore } from '../../playerClock';
import { buildSegmentGeometry } from './geometry';
import { applyFrame } from './stage.utils';
import type { StageColors } from './stageColors';

export interface MannequinProps {
  colors: StageColors;
  emphasis: ReadonlyMap<Segment, Emphasis> | null;
  /** The solved rig for the current frame (written by the stage before children update). */
  frames: FrameStore;
}

const faceGeometry = new SphereGeometry(0.06, 16, 12)
  .scale(1.1, 0.7, 0.5)
  .translate(0, 0.012, 0.072);

/** Smooth, faceless training mannequin; worked muscles glow in the activity colour. */
export function Mannequin({ colors, emphasis, frames }: MannequinProps) {
  const geometry = useMemo(() => buildSegmentGeometry(), []);
  const meshes = useRef<Partial<Record<Segment, Mesh>>>({});

  const materials = useMemo(() => {
    const make = (color: MeshStandardMaterial['color'], glow = 0) =>
      new MeshStandardMaterial({
        color,
        roughness: 0.55,
        metalness: 0.04,
        emissive: colors.accent,
        emissiveIntensity: glow,
      });
    return {
      body: make(colors.body),
      primary: make(colors.accent, 0.22),
      secondary: make(colors.bodySecondary, 0.06),
      face: new MeshStandardMaterial({ color: colors.face, roughness: 0.25, metalness: 0.3 }),
    };
  }, [colors]);

  useFrame(() => {
    const frame = frames.frame;
    if (!frame) return;
    for (const segment of SEGMENTS) {
      const mesh = meshes.current[segment];
      if (mesh) applyFrame(mesh, frame.segments[segment]);
    }
  });

  return (
    <group>
      {SEGMENTS.map((segment) => {
        const e = emphasis?.get(segment);
        return (
          <mesh
            key={segment}
            ref={(m) => {
              if (m) meshes.current[segment] = m;
            }}
            geometry={geometry[segment]}
            material={e ? materials[e] : materials.body}
          >
            {segment === 'head' && <mesh geometry={faceGeometry} material={materials.face} />}
          </mesh>
        );
      })}
    </group>
  );
}
