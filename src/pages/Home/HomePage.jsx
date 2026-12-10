import { DataSourceNotice } from '@/components/common/DataSourceNotice';
import { ErrorState } from '@/components/common/ErrorState';
import { SectionHeader } from '@/components/common/SectionHeader';
import { ProductGridSkeleton } from '@/components/common/Skeleton';
import { CategoryList } from '@/components/product/CategoryList';
import { ProductList } from '@/components/product/ProductList';
import { useCategories, useProducts } from '@/features/products/productQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { HeroCarousel } from './HeroCarousel';
import { ServiceHighlights } from './ServiceHighlights';

/**
 * [Topic 14] useQuery gives us { data, isPending, isError, error, refetch, isFetching }.
 * [Topic 5]  We pick what to render from those flags: skeleton → error → list.
 */
export default function HomePage() {
  useDocumentTitle('');
  const productsQuery = useProducts();
  const categoriesQuery = useCategories();

  const products = productsQuery.data?.items ?? [];
  // Derived data: computed during render, not stored in state.
  const bestSellers = products.filter((product) => product.isBestSeller).slice(0, 10);
  const deals = products
    .filter((product) => product.discountPercentage >= 15 && !product.isBestSeller)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <HeroCarousel />
      <ServiceHighlights />

      <section aria-labelledby="shop-by-category">
        <SectionHeader id="shop-by-category" title="Shop by Category" viewAllTo="/shop" />
        {categoriesQuery.isError ? (
          <ErrorState error={categoriesQuery.error} onRetry={categoriesQuery.refetch} isRetrying={categoriesQuery.isFetching} />
        ) : (
          <CategoryList categories={categoriesQuery.data ?? []} isLoading={categoriesQuery.isPending} />
        )}
      </section>

      <section aria-labelledby="best-sellers">
        <SectionHeader id="best-sellers" title="Best Sellers" viewAllTo="/best-sellers" />
        <DataSourceNotice source={productsQuery.data?.source} />
        {productsQuery.isPending && <ProductGridSkeleton count={5} layout="row" />}
        {productsQuery.isError && (
          <ErrorState title="Couldn't load products" error={productsQuery.error} onRetry={productsQuery.refetch} isRetrying={productsQuery.isFetching} />
        )}
        {productsQuery.isSuccess && <ProductList products={bestSellers} layout="row" />}
      </section>

      {deals.length > 0 && (
        <section aria-labelledby="todays-deals">
          <SectionHeader id="todays-deals" title="Today's Deals" viewAllTo="/deals" />
          <ProductList products={deals} layout="row" />
        </section>
      )}
    </div>
  );
}
