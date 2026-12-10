import { Loader2 } from 'lucide-react';

/** [Topic 21] Suspense fallback shown while a lazily-loaded page's code downloads. */
export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500" role="status">
      <Loader2 className="size-8 animate-spin text-brand-600" aria-hidden="true" />
      <p className="text-sm">Loading page…</p>
    </div>
  );
}
