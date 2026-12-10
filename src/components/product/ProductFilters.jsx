import { RotateCcw } from 'lucide-react';
import { useCategories } from '@/features/products/productQueries';

const PRICE_LIMITS = [
  { value: '', label: 'Any price' },
  { value: '25', label: 'Under $25' },
  { value: '50', label: 'Under $50' },
  { value: '100', label: 'Under $100' },
  { value: '500', label: 'Under $500' },
  { value: '1000', label: 'Under $1,000' },
];

const RATINGS = [0, 3, 4, 4.5];

const fieldsetClass = 'border-b border-slate-200 pb-4 dark:border-slate-800';
const legendClass = 'mb-2 text-sm font-semibold text-slate-900 dark:text-white';

/**
 * [Topic 11] This component does NOT own the filters. Its parent (ShopPage) passes the
 * current values down as props and receives changes back through callbacks
 * (onFilterChange / onToggleCategory / onReset). Data flows one way: down.
 *
 * [Topic 10] Every input here is CONTROLLED: `checked`/`value` come from props and
 * every change goes through onChange.
 */
export function ProductFilters({ filters, onFilterChange, onToggleCategory, onReset, hideCategories = false }) {
  const { data: categories = [] } = useCategories();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900 dark:text-white">Filters</h2>
        <button type="button" onClick={onReset} className="flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline dark:text-brand-500">
          <RotateCcw className="size-3" aria-hidden="true" /> Reset
        </button>
      </div>

      {!hideCategories && (
        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Category</legend>
          <div className="space-y-1.5">
            {categories.map((category) => (
              <label key={category.slug} className="flex cursor-pointer items-center gap-2 text-sm">
                {/* Checkbox: controlled with `checked` (not `value`) */}
                <input
                  type="checkbox"
                  checked={filters.categories.includes(category.slug)}
                  onChange={() => onToggleCategory(category.slug)}
                  className="size-4 rounded accent-brand-700"
                />
                <span className="flex-1">{category.name}</span>
                <span className="text-xs text-slate-400">{category.productCount}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Price</legend>
        <label htmlFor="price-limit" className="sr-only">
          Maximum price
        </label>
        {/* Select: controlled with `value`. We convert '' ↔ null at the boundary. */}
        <select
          id="price-limit"
          value={filters.maxPrice ?? ''}
          onChange={(event) => onFilterChange('maxPrice', event.target.value === '' ? null : Number(event.target.value))}
          className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-slate-900"
        >
          {PRICE_LIMITS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Customer rating</legend>
        <div className="space-y-1.5">
          {RATINGS.map((rating) => (
            <label key={rating} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="min-rating"
                checked={filters.minRating === rating}
                onChange={() => onFilterChange('minRating', rating)}
                className="size-4 accent-brand-700"
              />
              {rating === 0 ? 'Any rating' : `${rating} ★ & up`}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={filters.inStockOnly}
          onChange={(event) => onFilterChange('inStockOnly', event.target.checked)}
          className="size-4 rounded accent-brand-700"
        />
        In stock only
      </label>
    </div>
  );
}
