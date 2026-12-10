import { WifiOff } from 'lucide-react';

/** [Topic 5] Rendered only when the product API failed and the bundled catalogue is used. */
export function DataSourceNotice({ source }) {
  if (source !== 'fallback') return null; // returning null = render nothing
  return (
    <p role="status" className="mb-4 flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
      <WifiOff className="size-4 shrink-0" aria-hidden="true" />
      The product server is unreachable — showing the offline catalogue.
    </p>
  );
}
