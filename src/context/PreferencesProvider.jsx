import { useEffect, useMemo, useState } from 'react';
import { readJSON, writeJSON } from '@/services/storage';
import { PreferencesContext } from './PreferencesContext';

function getInitialPreferences() {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return { theme: prefersDark ? 'dark' : 'light', currency: 'USD', ...readJSON('preferences', {}) };
}

/** [Topic 18] Provider: owns the state and exposes it (plus updater functions) via context. */
export function PreferencesProvider({ children }) {
  // Lazy initial state: the function runs only on the first render.
  const [preferences, setPreferences] = useState(getInitialPreferences);

  // Effect = synchronise React state with systems OUTSIDE React (the <html> class + storage).
  useEffect(() => {
    document.documentElement.classList.toggle('dark', preferences.theme === 'dark');
    writeJSON('preferences', preferences);
  }, [preferences]);

  // useMemo keeps the context value's identity stable between renders, so consumers
  // only re-render when preferences really change.
  const value = useMemo(
    () => ({
      ...preferences,
      toggleTheme: () =>
        setPreferences((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' })),
      setCurrency: (currency) => setPreferences((prev) => ({ ...prev, currency })),
    }),
    [preferences],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
