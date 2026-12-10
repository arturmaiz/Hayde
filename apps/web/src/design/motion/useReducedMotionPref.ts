import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';

const KEY = 'hayde:reduce-motion';
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === 'true';
  } catch {
    return false;
  }
}

/** In-app "Reduce motion" setting (in addition to the OS preference). */
export function setReduceMotionPref(value: boolean): void {
  try {
    localStorage.setItem(KEY, String(value));
  } catch {
    /* storage unavailable */
  }
  document.documentElement.dataset.reduceMotion = String(value);
  listeners.forEach((l) => l());
}

export function useReduceMotionSetting(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => false,
  );
}

/** True when the OS OR the in-app setting asks for reduced motion. */
export function useReducedMotionPref(): boolean {
  const os = useReducedMotion() ?? false;
  const app = useReduceMotionSetting();
  return os || app;
}
