/**
 * OKLCH source values mirrored from app/styles/tokens.css, used where JS needs
 * real colors (3D materials, canvas confetti) and by the contrast test.
 */
export const THEME_COLORS = {
  dark: {
    bg: 'oklch(0.155 0.012 265)',
    surface1: 'oklch(0.195 0.013 265)',
    fg: 'oklch(0.97 0.005 265)',
    fg2: 'oklch(0.85 0.01 265)',
    muted: 'oklch(0.68 0.015 265)',
    accent: 'oklch(0.89 0.19 128)',
    onAccent: 'oklch(0.2 0.03 140)',
  },
  light: {
    bg: 'oklch(0.975 0.004 265)',
    surface1: 'oklch(1 0 0)',
    fg: 'oklch(0.2 0.02 265)',
    fg2: 'oklch(0.32 0.02 265)',
    muted: 'oklch(0.5 0.02 265)',
    accent: 'oklch(0.52 0.15 145)',
    onAccent: 'oklch(0.99 0.01 140)',
  },
} as const;

/** Hex approximations for libraries that don't parse OKLCH (canvas-confetti). */
export const CONFETTI_COLORS = ['#c4f56b', '#55e0b6', '#ff9a5c', '#7fc4ff', '#c79bff', '#ff8fbf'];
