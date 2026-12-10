// Small, safe wrappers around localStorage (it can throw in private mode or when full).
const PREFIX = 'spycoders:';

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage is full or unavailable — the app keeps working in memory.
  }
}

export function clearKey(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
