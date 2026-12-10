import { getFinalPrice } from '@/utils/pricing';

/**
 * Pure functions (no React!) that filter and sort products.
 * Keeping business logic out of components makes it easy to read, reuse and test.
 */
export const DEFAULT_FILTERS = {
  query: '',
  categories: [], // array of category slugs
  maxPrice: null, // null = no limit
  minRating: 0,
  inStockOnly: false,
  sort: 'featured',
};

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
];

/** Shop "presets" used by the Deals / New Arrivals / Best Sellers navigation links. */
export const SHOP_PRESETS = {
  all: { title: 'All Products', select: (products) => products },
  deals: { title: 'Deals', select: (products) => products.filter((p) => p.discountPercentage > 0) },
  new: {
    title: 'New Arrivals',
    select: (products) => [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 16),
  },
  best: { title: 'Best Sellers', select: (products) => products.filter((p) => p.isBestSeller) },
};

export function filterProducts(products, filters) {
  const query = filters.query.trim().toLowerCase();
  return products.filter((product) => {
    if (query && !`${product.title} ${product.brand} ${product.category}`.toLowerCase().includes(query)) {
      return false;
    }
    if (filters.categories.length > 0 && !filters.categories.includes(product.category)) return false;
    if (filters.maxPrice !== null && getFinalPrice(product) > filters.maxPrice) return false;
    if (product.rating < filters.minRating) return false;
    if (filters.inStockOnly && product.stock === 0) return false;
    return true;
  });
}

export function sortProducts(products, sort) {
  // Never sort the original array in place — copy it first (immutability).
  const copy = [...products];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => getFinalPrice(a) - getFinalPrice(b));
    case 'price-desc':
      return copy.sort((a, b) => getFinalPrice(b) - getFinalPrice(a));
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating);
    case 'newest':
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default:
      // "featured": best sellers first, then keep catalogue order
      return copy.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
  }
}

export function getHighestPrice(products) {
  return Math.ceil(products.reduce((max, product) => Math.max(max, getFinalPrice(product)), 0));
}
