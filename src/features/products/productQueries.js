import { useQuery } from '@tanstack/react-query';
import { getCategories, getProductById, getProducts } from '@/services/productService';

/**
 * [Topic 14] Query keys identify cached data. Same key → same cache entry.
 * Keeping them in one object avoids typos and makes invalidation easy:
 *   queryClient.invalidateQueries({ queryKey: productKeys.all }) refreshes every product query.
 */
export const productKeys = {
  all: ['products'],
  list: (filters) => ['products', 'list', filters],
  detail: (productId) => ['products', 'detail', String(productId)],
  categories: ['categories'],
};

/** Returns { items, source } — source is 'fallback' when the bundled catalogue was used. */
export function useProducts({ category } = {}) {
  return useQuery({
    queryKey: productKeys.list({ category: category ?? 'all' }),
    // React Query passes an AbortSignal: leaving the page cancels the request.
    queryFn: ({ signal }) => getProducts({ category, signal }),
  });
}

export function useProduct(productId) {
  return useQuery({
    queryKey: productKeys.detail(productId),
    queryFn: ({ signal }) => getProductById(productId, { signal }),
    enabled: Boolean(productId),
    retry: (failureCount, error) => error.status !== 404 && failureCount < 1, // don't retry "not found"
  });
}

export function useCategories() {
  return useQuery({
    queryKey: productKeys.categories,
    queryFn: ({ signal }) => getCategories({ signal }),
    staleTime: 5 * 60 * 1000, // categories rarely change → keep them fresh for 5 minutes
  });
}
