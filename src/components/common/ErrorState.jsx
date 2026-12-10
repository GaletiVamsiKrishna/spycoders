import { RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from './Button';

/** [Topic 15] Fallback UI for a failed API request, with an optional "Try again" action. */
export function ErrorState({ title = 'Something went wrong', error, onRetry, isRetrying = false }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-900/60 dark:bg-red-950/30"
    >
      <TriangleAlert className="size-8 text-red-600" aria-hidden="true" />
      <h2 className="mt-3 font-semibold text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
        {error?.message ?? 'Please try again in a moment.'}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry} isLoading={isRetrying}>
          {!isRetrying && <RefreshCw className="size-4" aria-hidden="true" />}
          Try again
        </Button>
      )}
    </div>
  );
}
