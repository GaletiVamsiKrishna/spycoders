import { useCallback, useMemo, useState } from 'react';
import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { DataSourceNotice } from '@/components/common/DataSourceNotice';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ProductGridSkeleton } from '@/components/common/Skeleton';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductList } from '@/components/product/ProductList';
import { SortSelect } from '@/components/product/SortSelect';
import {
  DEFAULT_FILTERS,
  filterProducts,
  SHOP_PRESETS,
  sortProducts,
} from '@/features/products/filterProducts';
import { useProducts } from '@/features/products/productQueries';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/utils/cn';

/**
 * Shop / Deals / New Arrivals / Best Sellers (same page, different `preset`).
 *
 * [Topic 11] LIFTING STATE UP: <ProductFilters> (changes filters) and <ProductList>
 *   (shows the result) are siblings. The shared `filters` state lives HERE, in their closest
 *   common parent, and flows down as props. No duplicated copies of the filters anywhere.
 * [Topic 7]  `filters` is an OBJECT in state → always replace it with a new object
 *   (spread) and use functional updates because each update depends on the previous value.
 * [Topic 21] useMemo + useCallback + React.memo(ProductCard) work together here.
 */
export default function ShopPage({ preset = 'all', initialQuery = '' }) {
  const { title } = SHOP_PRESETS[preset];
  useDocumentTitle(initialQuery ? `Search: ${initialQuery}` : title);

  const productsQuery = useProducts();
  const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS, query: initialQuery }));
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // [Topic 12] Typing updates filters.query instantly (so the input feels responsive), but
  // the list is filtered with the DEBOUNCED value — only after typing pauses for 350ms.
  const debouncedQuery = useDebounce(filters.query, 350);

  // Stable callbacks (useCallback) passed down to the filter panel.
  const updateFilter = useCallback((name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  }, []);

  const toggleCategory = useCallback((slug) => {
    setFilters((prev) => ({
      ...prev,
      // Immutable array updates: filter() to remove, spread to add — never push/splice.
      categories: prev.categories.includes(slug)
        ? prev.categories.filter((category) => category !== slug)
        : [...prev.categories, slug],
    }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const allProducts = productsQuery.data?.items;
  const { categories, maxPrice, minRating, inStockOnly, sort } = filters;

  // [Topic 21] useMemo: filtering + sorting the whole catalogue is the most expensive work
  // on this page. It re-runs only when an input it depends on changes. Note that
  // `filters.query` is NOT a dependency — only `debouncedQuery` is — so keystrokes
  // don't trigger recalculation.
  const visibleProducts = useMemo(() => {
    if (!allProducts) return [];
    const presetProducts = SHOP_PRESETS[preset].select(allProducts);
    const filtered = filterProducts(presetProducts, {
      query: debouncedQuery,
      categories,
      maxPrice,
      minRating,
      inStockOnly,
    });
    return sortProducts(filtered, sort);
  }, [allProducts, preset, debouncedQuery, categories, maxPrice, minRating, inStockOnly, sort]);

  const activeFilterCount =
    categories.length + (maxPrice !== null ? 1 : 0) + (minRating > 0 ? 1 : 0) + (inStockOnly ? 1 : 0);
  const isSearching = filters.query !== debouncedQuery;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
          <p className="text-sm text-slate-500" aria-live="polite">
            {productsQuery.isSuccess && `${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'}`}
            {isSearching && ' · searching…'}
          </p>
        </div>
        <SortSelect value={sort} onChange={(value) => updateFilter('sort', value)} />
      </div>

      <div className="relative mb-4">
        <label htmlFor="shop-search" className="sr-only">
          Search within {title}
        </label>
        <input
          id="shop-search"
          type="search"
          value={filters.query}
          onChange={(event) => updateFilter('query', event.target.value)}
          placeholder={`Search within ${title.toLowerCase()}…`}
          className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none dark:border-slate-600 dark:bg-slate-900"
        />
        {filters.query && (
          <button type="button" onClick={() => updateFilter('query', '')} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700" aria-label="Clear search">
            <X className="size-4" />
          </button>
        )}
      </div>

      <Button variant="outline" size="sm" className="mb-4 xl:hidden" onClick={() => setShowMobileFilters((open) => !open)} aria-expanded={showMobileFilters}>
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
      </Button>

      <div className="grid gap-6 xl:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className={cn('rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 xl:block', showMobileFilters ? 'block' : 'hidden')}>
          <ProductFilters filters={filters} onFilterChange={updateFilter} onToggleCategory={toggleCategory} onReset={resetFilters} />
        </aside>

        <section aria-label="Products">
          <DataSourceNotice source={productsQuery.data?.source} />
          {productsQuery.isPending ? (
            <ProductGridSkeleton count={8} layout="compact" />
          ) : productsQuery.isError ? (
            <ErrorState title="Couldn't load products" error={productsQuery.error} onRetry={productsQuery.refetch} isRetrying={productsQuery.isFetching} />
          ) : visibleProducts.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No products match your filters"
              description="Try a different search term or remove some filters."
              action={<Button onClick={resetFilters}>Clear filters</Button>}
            />
          ) : (
            <ProductList products={visibleProducts} layout="compact" />
          )}
        </section>
      </div>
    </div>
  );
}
