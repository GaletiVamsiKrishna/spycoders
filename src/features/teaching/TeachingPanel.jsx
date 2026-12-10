import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { GraduationCap, X } from 'lucide-react';
import { useTeachingFlags } from '@/hooks/useTeachingFlags';
import { teachingFlags } from '@/services/teachingFlags';

const API_MODES = [
  { value: 'normal', label: 'Normal', help: 'Requests work as usual.' },
  { value: 'fallback', label: 'Offline + fallback', help: 'API fails; products load from the bundled catalogue.' },
  { value: 'fail', label: 'Offline, no fallback', help: 'API fails and error states are shown.' },
];

/**
 * DEVELOPMENT-ONLY classroom tool (not included in production builds — see RootLayout).
 * Lets the teacher trigger states that are otherwise hard to show:
 *  - network failures (Topic 13/14/15)
 *  - a rendering crash caught by the ErrorBoundary (Topic 15)
 *  - render counts on ProductCard to see React.memo working (Topic 21)
 */
export default function TeachingPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const flags = useTeachingFlags();
  const queryClient = useQueryClient();

  function setApiMode(apiMode) {
    teachingFlags.set({ apiMode });
    // Throw away cached server data so every query refetches under the new mode.
    queryClient.resetQueries();
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed right-20 bottom-4 z-50 flex items-center gap-2 rounded-full bg-fuchsia-700 px-3 py-2 text-xs font-semibold text-white shadow-lg hover:bg-fuchsia-800"
        aria-label="Open Teaching Panel"
      >
        <GraduationCap className="size-4" aria-hidden="true" /> Teach
        {flags.apiMode !== 'normal' && <span className="size-2 rounded-full bg-amber-300" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <aside className="fixed right-4 bottom-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-fuchsia-200 bg-white p-4 text-sm shadow-2xl dark:border-fuchsia-900 dark:bg-slate-900" aria-label="Teaching Panel">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-fuchsia-700 dark:text-fuchsia-400">
          <GraduationCap className="size-5" aria-hidden="true" /> Teaching Panel
        </h2>
        <button type="button" onClick={() => setIsOpen(false)} className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close Teaching Panel">
          <X className="size-4" />
        </button>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="mb-1 font-medium">API mode</legend>
        {API_MODES.map((mode) => (
          <label key={mode.value} className="flex cursor-pointer items-start gap-2">
            <input type="radio" name="api-mode" checked={flags.apiMode === mode.value} onChange={() => setApiMode(mode.value)} className="mt-1 accent-fuchsia-700" />
            <span>
              <span className="font-medium">{mode.label}</span>
              <span className="block text-xs text-slate-500">{mode.help}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={flags.showRenderCounts} onChange={(event) => teachingFlags.set({ showRenderCounts: event.target.checked })} className="accent-fuchsia-700" />
          Show ProductCard render counts
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={flags.crashProductPage} onChange={(event) => teachingFlags.set({ crashProductPage: event.target.checked })} className="accent-fuchsia-700" />
          Crash the product details page
        </label>
      </div>

      <div className="mt-4 flex gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
        <button type="button" onClick={() => queryClient.invalidateQueries()} className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-xs hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800">
          Invalidate all queries
        </button>
        <button
          type="button"
          onClick={() => {
            teachingFlags.reset();
            queryClient.resetQueries();
          }}
          className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-xs hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
        >
          Reset switches
        </button>
      </div>
    </aside>
  );
}
