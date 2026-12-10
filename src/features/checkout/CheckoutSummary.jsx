import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { OrderTotals } from '@/components/cart/OrderTotals';
import { useCurrency } from '@/context/PreferencesContext';

/**
 * [Topic 18] PROP DRILLING (on purpose, small scale):
 *   CheckoutPage ──items, totals──▶ CheckoutSummary ──totals──▶ OrderTotals
 * CheckoutSummary doesn't use `totals` itself — it only passes it down. With 2 levels that
 * is fine and explicit. If it went through 4–5 components it would become painful; that's
 * when Context helps.
 * Compare `formatPrice`: it comes from PreferencesContext via useCurrency(), so `currency`
 * never has to be drilled through CheckoutPage → CheckoutSummary → OrderTotals.
 */
export function CheckoutSummary({ items, totals }) {
  const formatPrice = useCurrency();

  return (
    <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 xl:sticky xl:top-[calc(var(--header-height,0px)+1rem)] dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Order summary</h2>
      <ul className="mb-4 max-h-64 space-y-3 overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-3">
            <div className="relative size-12 shrink-0 rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
              <ImageWithFallback src={item.thumbnail} alt="" className="size-full object-contain" />
              <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-slate-700 text-[10px] font-bold text-white">
                {item.quantity}
              </span>
            </div>
            <span className="line-clamp-2 flex-1 text-sm">{item.title}</span>
            <span className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <OrderTotals totals={totals} />
    </aside>
  );
}
