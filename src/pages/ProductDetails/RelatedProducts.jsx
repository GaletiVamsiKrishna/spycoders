import { SectionHeader } from '@/components/common/SectionHeader';
import { ProductList } from '@/components/product/ProductList';
import { useProducts } from '@/features/products/productQueries';

/**
 * Re-uses the cached category query: if the user came from /category/:slug, this renders
 * instantly from React Query's cache (no loading state, no new request while fresh).
 */
export function RelatedProducts({ product }) {
  const { data } = useProducts({ category: product.category });
  const related = (data?.items ?? []).filter((item) => item.id !== product.id).slice(0, 5);

  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-products" className="mt-12">
      <SectionHeader id="related-products" title="You may also like" viewAllTo={`/category/${product.category}`} />
      <ProductList products={related} layout="row" />
    </section>
  );
}
