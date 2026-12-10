import { useCurrency } from '@/context/PreferencesContext';
import { getFinalPrice } from '@/utils/pricing';
import { cn } from '@/utils/cn';

/**
 * Shows a product's price in the user's currency.
 * [Topic 18] Reads currency from Context via useCurrency() — no `currency` prop needs to be
 * passed down through ProductList → ProductCard → Price.
 * [Topic 5] The original price is only shown when there is a discount.
 */
export function Price({ product, size = 'md', className }) {
  const formatPrice = useCurrency();
  const finalPrice = getFinalPrice(product);
  const hasDiscount = product.discountPercentage > 0;

  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span
        className={cn(
          'font-bold text-slate-900 dark:text-white',
          size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-sm' : 'text-base',
        )}
      >
        {formatPrice(finalPrice)}
      </span>
      {hasDiscount && (
        <span className="text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>
      )}
    </div>
  );
}
