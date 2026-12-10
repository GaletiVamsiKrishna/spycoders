import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';
import { TrackingTimeline } from '@/components/orders/TrackingTimeline';
import { useCurrency } from '@/context/PreferencesContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getOrderById } from '@/services/orderService';

/**
 * Track Order — the ONE place where data is fetched with a plain useEffect
 * (everywhere else uses React Query). Compare the two approaches!
 *
 * [Topic 10] The order-number input is UNCONTROLLED: no value/onChange. The DOM keeps the
 *            text; we read it through a ref when the form is submitted. `defaultValue` only
 *            sets the starting text.
 * [Topic 12] Fetching in an effect:
 *            - the effect runs when `request` changes (dependency array)
 *            - AbortController + cleanup cancel an in-flight request if a new search starts
 *              or the page unmounts (no "setState on unmounted component", no race conditions)
 *            - we must manage loading / error / data state BY HAND (React Query does this for us)
 */
export default function TrackOrderPage() {
  useDocumentTitle('Track order');
  const formatPrice = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrderId = searchParams.get('order') ?? '';
  const inputRef = useRef(null);

  // `attempt` lets the user re-search the same number (a new object → the effect re-runs).
  const [request, setRequest] = useState({ orderId: initialOrderId, attempt: 0 });
  const [result, setResult] = useState(() => ({ status: initialOrderId ? 'loading' : 'idle', order: null, error: null }));

  useEffect(() => {
    if (!request.orderId) return undefined;
    const controller = new AbortController();

    getOrderById(request.orderId, { signal: controller.signal })
      .then((order) => setResult({ status: 'success', order, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return; // we cancelled it on purpose
        setResult({ status: 'error', order: null, error });
      });

    // Cleanup: runs before the next effect and on unmount.
    return () => controller.abort();
  }, [request]);

  function handleSubmit(event) {
    event.preventDefault();
    const orderId = inputRef.current.value.trim(); // read the DOM value via the ref
    if (!orderId) {
      inputRef.current.focus();
      return;
    }
    setResult({ status: 'loading', order: null, error: null });
    setRequest((prev) => ({ orderId, attempt: prev.attempt + 1 }));
    setSearchParams({ order: orderId }, { replace: true });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Track your order</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter the order number from your confirmation (try <code className="font-mono">SC-100245</code>).
        </p>
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2" noValidate>
          <label htmlFor="order-number" className="sr-only">
            Order number
          </label>
          <input
            ref={inputRef}
            id="order-number"
            name="orderNumber"
            defaultValue={initialOrderId}
            placeholder="e.g. SC-123456"
            autoComplete="off"
            className="h-11 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 font-mono text-sm uppercase placeholder:font-sans placeholder:normal-case dark:border-slate-600 dark:bg-slate-900"
          />
          <Button type="submit" size="lg" isLoading={result.status === 'loading'}>
            {result.status !== 'loading' && <Search className="size-4" aria-hidden="true" />} Track
          </Button>
        </form>
      </div>

      <div className="mt-6" aria-live="polite">
        {result.status === 'idle' && (
          <div className="flex flex-col items-center py-10 text-center text-slate-500">
            <PackageSearch className="size-10" aria-hidden="true" />
            <p className="mt-2 text-sm">Your order status will appear here.</p>
          </div>
        )}
        {result.status === 'loading' && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900" role="status" aria-label="Loading order">
            <Skeleton className="h-5 w-40" />
            {[1, 2, 3, 4, 5].map((n) => (
              <Skeleton key={n} className="h-10 w-full" />
            ))}
          </div>
        )}
        {result.status === 'error' && (
          <ErrorState
            title={result.error.status === 404 ? 'Order not found' : 'Could not load the order'}
            error={result.error}
            onRetry={result.error.status === 404 ? undefined : () => {
              setResult({ status: 'loading', order: null, error: null });
              setRequest((prev) => ({ ...prev, attempt: prev.attempt + 1 }));
            }}
          />
        )}
        {result.status === 'success' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-500">Order</p>
                <p className="font-mono text-lg font-semibold">{result.order.id}</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-slate-500">{result.order.totals.itemCount} item(s)</p>
                <p className="font-semibold">{formatPrice(result.order.totals.total)}</p>
              </div>
            </div>
            <TrackingTimeline order={result.order} />
          </div>
        )}
      </div>
    </div>
  );
}
