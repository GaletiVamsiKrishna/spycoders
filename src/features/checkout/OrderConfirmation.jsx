import { CircleCheckBig } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useCurrency } from '@/context/PreferencesContext';

export function OrderConfirmation({ order }) {
  const formatPrice = useCurrency();
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <CircleCheckBig className="mx-auto size-14 text-emerald-500" aria-hidden="true" />
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Thank you for your order!</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        Your order number is <strong className="font-mono text-slate-900 dark:text-white">{order.id}</strong>.
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Total paid: {formatPrice(order.totals.total)} · {order.totals.itemCount} item(s)
      </p>
      {order.remoteRef && (
        <p className="mt-1 text-xs text-slate-400">Confirmed by the demo API (reference #{order.remoteRef}).</p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button to={`/track-order?order=${order.id}`}>Track this order</Button>
        <Button to="/orders" variant="outline">
          View all orders
        </Button>
        <Button to="/shop" variant="ghost">
          Keep shopping
        </Button>
      </div>
    </div>
  );
}
