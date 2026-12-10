import { describe, expect, it } from 'vitest';

import { THEME_COLORS } from './colors';
import { contrastRatio } from './oklch';

describe('color contrast (WCAG 2.2 AA)', () => {
  for (const [theme, c] of Object.entries(THEME_COLORS)) {
    it(`${theme}: body text ≥ 4.5:1`, () => {
      expect(contrastRatio(c.fg, c.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.fg2, c.surface1)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.muted, c.bg)).toBeGreaterThanOrEqual(4.5);
    });
    it(`${theme}: text on accent ≥ 4.5:1`, () => {
      expect(contrastRatio(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
