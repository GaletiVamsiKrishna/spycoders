import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, FolderX, PackageSearch } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { DataSourceNotice } from '@/components/common/DataSourceNotice';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ProductGridSkeleton, Skeleton } from '@/components/common/Skeleton';
import { CategoryIcon } from '@/components/product/CategoryIcon';
import { ProductList } from '@/components/product/ProductList';
import { SortSelect } from '@/components/product/SortSelect';
import { sortProducts } from '@/features/products/filterProducts';
import { useCategories, useProducts } from '@/features/products/productQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

/**
 * /category/:categorySlug
 * [Topic 6]  useParams() reads the dynamic part of the URL.
 * [Topic 14] useProducts({ category }) → query key ['products','list',{category}].
 *            Each category is cached separately; going back to a visited category is instant.
 */
export default function CategoryPage() {
  const { categorySlug } = useParams();
  const [sort, setSort] = useState('featured');
  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ category: categorySlug });

  const category = categoriesQuery.data?.find((item) => item.slug === categorySlug);
  useDocumentTitle(category?.name ?? 'Category');

  if (categoriesQuery.isSuccess && !category) {
    return (
      <EmptyState
        icon={FolderX}
        title="Category not found"
        description={`There is no category called "${categorySlug}".`}
        action={<Button to="/shop">Browse all products</Button>}
      />
    );
  }

  const products = sortProducts(productsQuery.data?.items ?? [], sort);

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-700">Home</Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="text-slate-800 dark:text-slate-200" aria-current="page">{category?.name ?? '…'}</span>
      </nav>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand-700 dark:bg-brand-800/30 dark:text-brand-200">
            {category ? <CategoryIcon name={category.icon} className="size-6" /> : <Skeleton className="size-6" />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{category?.name ?? 'Loading…'}</h1>
            {productsQuery.isSuccess && <p className="text-sm text-slate-500">{products.length} products</p>}
          </div>
        </div>
        <SortSelect value={sort} onChange={setSort} />
      </div>

      <DataSourceNotice source={productsQuery.data?.source} />
      {productsQuery.isPending && <ProductGridSkeleton count={8} />}
      {productsQuery.isError && <ErrorState error={productsQuery.error} onRetry={productsQuery.refetch} isRetrying={productsQuery.isFetching} />}
      {productsQuery.isSuccess &&
        (products.length > 0 ? (
          <ProductList products={products} />
        ) : (
          <EmptyState icon={PackageSearch} title="No products yet" description="Check back soon — new products arrive every week." />
        ))}
    </div>
  );
}
