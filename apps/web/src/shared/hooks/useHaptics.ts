import { useCallback } from 'react';

const PATTERNS: Record<'tap' | 'success' | 'warning' | 'heavy', number | number[]> = {
  tap: 8,
  success: [12, 40, 18],
  warning: [30, 50, 30],
  heavy: 24,
};

/** Haptic feedback where supported (Android/Chrome); a silent no-op elsewhere. */
export function useHaptics() {
  return useCallback((kind: keyof typeof PATTERNS = 'tap') => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(PATTERNS[kind]);
      } catch {
        /* ignore */
      }
    }
  }, []);
}
