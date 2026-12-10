import { Package, RefreshCw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';
import { OrderCard } from '@/components/orders/OrderCard';
import { useAuth } from '@/features/auth/AuthContext';
import { useOrders } from '@/features/orders/orderQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

/**
 * [Topic 14] Order history with useQuery.
 *  - isPending:  no cached data yet → skeletons
 *  - isFetching: a (background) request is running → small "Refreshing…" indicator
 *  - After placing an order, usePlaceOrder() invalidates ['orders'] so this list refetches.
 */
export default function OrdersPage() {
  useDocumentTitle('My orders');
  const { user } = useAuth();
  const { data: orders, isPending, isError, error, refetch, isFetching, dataUpdatedAt } = useOrders(user.id);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Order history</h1>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          {isFetching ? (
            <span role="status">Refreshing…</span>
          ) : (
            dataUpdatedAt > 0 && <span>Updated {new Date(dataUpdatedAt).toLocaleTimeString()}</span>
          )}
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching} aria-label="Refresh orders">
            <RefreshCw className={isFetching ? 'size-4 animate-spin' : 'size-4'} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {isPending ? (
        <div className="space-y-3" role="status" aria-label="Loading orders">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState title="Couldn't load your orders" error={error} onRetry={refetch} isRetrying={isFetching} />
      ) : orders.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" description="When you place an order it will show up here." action={<Button to="/shop">Start shopping</Button>} />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
