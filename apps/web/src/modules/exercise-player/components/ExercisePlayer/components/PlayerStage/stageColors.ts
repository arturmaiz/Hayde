import { useMemo } from 'react';
import { Color, LinearSRGBColorSpace } from 'three';

import { oklchToLinearRgb, parseOklch } from '@design/tokens';
import { useTheme } from '@shared/lib/theme';

function cssColor(variable: string, fallback: string): Color {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  try {
    const [r, g, b] = oklchToLinearRgb(parseOklch(raw || fallback));
    return new Color().setRGB(r, g, b, LinearSRGBColorSpace);
  } catch {
    return new Color(fallback);
  }
}

export interface StageColors {
  body: Color;
  bodySecondary: Color;
  accent: Color;
  face: Color;
  metal: Color;
  plate: Color;
  floor: Color;
  mat: Color;
  band: Color;
  wood: Color;
}

/** Design tokens (OKLCH CSS variables) resolved into three.js colours; follows the theme. */
export function useStageColors(accentVar: string): StageColors {
  const theme = useTheme();
  return useMemo(() => {
    const accent = cssColor(accentVar, 'oklch(0.89 0.19 128)');
    const body = cssColor('--muted', 'oklch(0.68 0.015 265)').multiplyScalar(
      theme === 'dark' ? 1.25 : 1.6,
    );
    const fg = cssColor('--fg', 'oklch(0.97 0.005 265)');
    const surface = cssColor('--surface-2', 'oklch(0.235 0.014 265)');
    return {
      body,
      bodySecondary: body.clone().lerp(accent, 0.45),
      accent,
      face: surface.clone().multiplyScalar(0.6),
      metal: fg.clone().multiplyScalar(theme === 'dark' ? 0.35 : 0.12),
      plate: surface.clone().multiplyScalar(theme === 'dark' ? 0.7 : 0.25),
      floor: surface,
      mat: accent.clone().multiplyScalar(0.18).lerp(surface, 0.4),
      band: accent.clone().lerp(new Color(1, 0.3, 0.2), 0.5),
      wood: cssColor('--act-strength', 'oklch(0.75 0.16 42)').multiplyScalar(0.55),
    };
  }, [accentVar, theme]);
}
