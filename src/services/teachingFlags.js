import { readJSON, writeJSON } from './storage';

/**
 * Classroom switches used by the dev-only Teaching Panel.
 * A tiny external store: plain JS (so Axios interceptors can read it) that React
 * components subscribe to with useSyncExternalStore (see hooks/useTeachingFlags.js).
 *
 * apiMode:
 *   'normal'   – requests behave normally
 *   'fallback' – every request fails; product data falls back to the bundled catalogue
 *   'fail'     – every request fails with NO fallback, so error states are visible
 */
const DEFAULT_FLAGS = { apiMode: 'normal', showRenderCounts: false, crashProductPage: false };

let flags = { ...DEFAULT_FLAGS, ...readJSON('teaching', {}) };
const listeners = new Set();

export const teachingFlags = {
  get: () => flags,
  set(patch) {
    flags = { ...flags, ...patch }; // immutable update → new snapshot reference
    writeJSON('teaching', flags);
    listeners.forEach((listener) => listener());
  },
  reset() {
    teachingFlags.set(DEFAULT_FLAGS);
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
