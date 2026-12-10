import confetti from 'canvas-confetti';

import { CONFETTI_COLORS } from '../../tokens/colors';

function reduced(): boolean {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.reduceMotion === 'true'
  );
}

/** Celebration burst (no web worker → no blob: URLs → strict CSP friendly). */
export function celebrate(kind: 'workout' | 'pr' | 'milestone' = 'workout'): void {
  if (reduced()) return;
  const fire = confetti.create(undefined, { resize: true, useWorker: false });
  const base = { colors: CONFETTI_COLORS, disableForReducedMotion: true, zIndex: 100 };
  if (kind === 'pr') {
    void fire({
      ...base,
      particleCount: 90,
      spread: 70,
      startVelocity: 45,
      origin: { y: 0.65 },
      shapes: ['star'],
    });
    return;
  }
  const end = Date.now() + (kind === 'milestone' ? 900 : 500);
  const frame = () => {
    void fire({ ...base, particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
    void fire({ ...base, particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}
