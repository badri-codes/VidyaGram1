import { useSyncExternalStore } from 'react';

const LOW_DATA_MODE_KEY = 'vidyagram_v2_low_data_mode';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

let mediaQueryList;

function getMotionQuery() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }

  mediaQueryList ??= window.matchMedia(REDUCED_MOTION_QUERY);
  return mediaQueryList;
}

function subscribeToMotionPreference(onChange) {
  const query = getMotionQuery();
  if (!query) return () => {};

  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getMotionSnapshot() {
  return getMotionQuery()?.matches ?? false;
}

function getServerMotionSnapshot() {
  return false;
}

function getStoredLowDataPreference() {
  if (typeof window === 'undefined') return false;

  try {
    return window.localStorage.getItem(LOW_DATA_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

/** Persist a user's low-data preference for later sessions. */
export function persistLowDataModePreference(enabled) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(LOW_DATA_MODE_KEY, String(Boolean(enabled)));
    window.dispatchEvent(new Event('storage'));
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }
}

export function useMotionPreferences(lowDataMode) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionSnapshot,
    getServerMotionSnapshot,
  );
  const shouldReduceMotion = prefersReducedMotion || (lowDataMode ?? getStoredLowDataPreference());

  return {
    prefersReducedMotion,
    shouldReduceMotion,
    springTransition: shouldReduceMotion
      ? { duration: 0 }
      : { type: 'spring', stiffness: 300, damping: 30 },
    fastTransition: shouldReduceMotion ? { duration: 0 } : { duration: 0.15 },
  };
}
