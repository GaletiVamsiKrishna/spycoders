import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectWishlistItems } from '@/features/wishlist/wishlistSlice';
import { useProductActions } from '@/features/products/useProductActions';
import { cn } from '@/utils/cn';
import { PRODUCT_GRID_LAYOUTS } from './gridLayouts';
import ProductCard from './ProductCard';

/**
 * [Topic 4] Renders an array of products with .map().
 * key={product.id}: a STABLE, UNIQUE id. React uses keys during reconciliation to match
 * each card with its previous render, so when the list is sorted/filtered React moves
 * existing DOM nodes instead of destroying and re-creating them.
 * (Using the array index as key would break that when the order changes.)
 */
export function ProductList({ products, layout = 'grid', className }) {
  const wishlistItems = useSelector(selectWishlistItems);
  const { handleAddToCart, handleToggleWishlist } = useProductActions();

  // A Set gives O(1) lookups; rebuilt only when the wishlist changes.
  const wishlistedIds = useMemo(() => new Set(wishlistItems.map((item) => item.id)), [wishlistItems]);

  return (
    <div className={cn(PRODUCT_GRID_LAYOUTS[layout], className)}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isWishlisted={wishlistedIds.has(product.id)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
        />
      ))}
    </div>
  );
}
