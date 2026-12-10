import type { BodyRegion } from '@hayde/domain';

/** Hotspot centres on the 200×400 figure (front view; paired joints appear on both sides). */
export const HOTSPOTS: readonly { region: BodyRegion; x: number; y: number }[] = [
  { region: 'neck', x: 100, y: 74 },
  { region: 'shoulder', x: 64, y: 98 },
  { region: 'shoulder', x: 136, y: 98 },
  { region: 'upper_back', x: 100, y: 126 },
  { region: 'elbow', x: 48, y: 162 },
  { region: 'elbow', x: 152, y: 162 },
  { region: 'lower_back', x: 100, y: 176 },
  { region: 'wrist', x: 38, y: 214 },
  { region: 'wrist', x: 162, y: 214 },
  { region: 'hip', x: 80, y: 212 },
  { region: 'hip', x: 120, y: 212 },
  { region: 'knee', x: 82, y: 290 },
  { region: 'knee', x: 118, y: 290 },
  { region: 'ankle', x: 84, y: 364 },
  { region: 'ankle', x: 116, y: 364 },
];

/** Semantic color per severity (1 mild → 3 severe). */
export const SEVERITY_COLOR = [
  'var(--border-strong)',
  'var(--warning)',
  'color-mix(in oklch, var(--warning) 45%, var(--danger))',
  'var(--danger)',
] as const;
