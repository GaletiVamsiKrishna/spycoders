import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useCurrency } from '@/context/PreferencesContext';
import { getOrderProgress } from '@/services/orderService';

const STATUS_TONES = { placed: 'slate', packed: 'amber', shipped: 'brand', 'out-for-delivery': 'brand', delivered: 'green' };

export function OrderCard({ order }) {
  const formatPrice = useCurrency();
  const { status } = getOrderProgress(order);

  return (
    <article className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 text-sm dark:border-slate-800">
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          <p>
            <span className="block text-xs text-slate-500">Order</span>
            <span className="font-mono font-semibold">{order.id}</span>
          </p>
          <p>
            <span className="block text-xs text-slate-500">Placed</span>
            {new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </p>
          <p>
            <span className="block text-xs text-slate-500">Total</span>
            <span className="font-semibold">{formatPrice(order.totals.total)}</span>
          </p>
        </div>
        <Badge tone={STATUS_TONES[status.key]}>{status.label}</Badge>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <ul className="flex -space-x-2">
          {order.items.slice(0, 4).map((item) => (
            <li key={item.productId} className="size-12 overflow-hidden rounded-md border-2 border-white bg-slate-50 dark:border-slate-900 dark:bg-slate-800" title={`${item.quantity} × ${item.title}`}>
              <ImageWithFallback src={item.thumbnail} alt={item.title} className="size-full object-contain" />
            </li>
          ))}
          {order.items.length > 4 && (
            <li className="grid size-12 place-items-center rounded-md border-2 border-white bg-slate-100 text-xs font-semibold dark:border-slate-900 dark:bg-slate-800">
              +{order.items.length - 4}
            </li>
          )}
        </ul>
        <Button to={`/track-order?order=${order.id}`} variant="outline" size="sm">
          Track order
        </Button>
      </div>
    </article>
  );
}
