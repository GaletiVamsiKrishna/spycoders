import { useCurrency } from '@/context/PreferencesContext';

/** Subtotal / discount / shipping / tax / total rows (used by the cart and checkout). */
export function OrderTotals({ totals }) {
  const formatPrice = useCurrency();
  const rows = [
    { label: `Subtotal (${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'})`, value: formatPrice(totals.subtotal) },
    totals.discount > 0 && { label: 'Coupon discount', value: `−${formatPrice(totals.discount)}`, className: 'text-emerald-600' },
    { label: 'Shipping', value: totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping) },
    { label: 'Estimated tax (8%)', value: formatPrice(totals.tax) },
  ].filter(Boolean); // drop the `false` row when there is no discount

  return (
    <dl className="space-y-2 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between">
          <dt className="text-slate-600 dark:text-slate-400">{row.label}</dt>
          <dd className={row.className ?? 'font-medium'}>{row.value}</dd>
        </div>
      ))}
      <div className="flex justify-between border-t border-slate-200 pt-3 text-base dark:border-slate-700">
        <dt className="font-semibold text-slate-900 dark:text-white">Total</dt>
        <dd className="font-bold text-slate-900 dark:text-white">{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  );
}
