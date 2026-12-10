import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { useCurrency } from '@/context/PreferencesContext';

/** One row of the cart. All changes are reported to the parent through callbacks. */
export function CartLine({ item, onQuantityChange, onRemove }) {
  const formatPrice = useCurrency();
  const hasDiscount = item.originalPrice > item.price;

  return (
    <li className="flex gap-4 py-4">
      <Link to={`/product/${item.productId}`} className="size-20 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-50 sm:size-24 dark:border-slate-700 dark:bg-slate-800">
        <ImageWithFallback src={item.thumbnail} alt={item.title} className="size-full object-contain" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link to={`/product/${item.productId}`} className="line-clamp-2 font-medium text-slate-900 hover:text-brand-700 dark:text-white">
            {item.title}
          </Link>
          <p className="mt-1 text-sm text-slate-500">
            {formatPrice(item.price)} each
            {hasDiscount && <span className="ml-2 line-through">{formatPrice(item.originalPrice)}</span>}
          </p>
          {item.quantity >= item.stock && <p className="mt-1 text-xs text-amber-600">Maximum available quantity</p>}
        </div>
        <div className="flex items-center gap-3 sm:flex-col sm:items-end">
          <p className="font-semibold text-slate-900 dark:text-white">{formatPrice(item.price * item.quantity)}</p>
          <div className="flex items-center gap-2">
            <QuantityStepper
              size="sm"
              value={item.quantity}
              max={item.stock}
              onChange={(quantity) => onQuantityChange(item.productId, quantity)}
              label={`Quantity of ${item.title}`}
            />
            <button
              type="button"
              onClick={() => onRemove(item)}
              className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
              aria-label={`Remove ${item.title} from cart`}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
