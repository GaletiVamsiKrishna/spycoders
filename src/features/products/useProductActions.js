import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/features/cart/cartSlice';
import { toggleWishlist } from '@/features/wishlist/wishlistSlice';
import { useToast } from '@/context/ToastContext';

/**
 * Cart/wishlist actions shared by every product list.
 * [Topic 21] useCallback keeps these function references STABLE between renders.
 * That matters because they are passed as props to the memoised <ProductCard>:
 * a new function on every render would make React.memo useless.
 */
export function useProductActions() {
  const dispatch = useDispatch();
  const toast = useToast();

  const handleAddToCart = useCallback(
    (product, quantity = 1) => {
      if (product.stock === 0) return;
      dispatch(addToCart(product, quantity));
      toast.success('Added to cart', `${quantity} × ${product.title}`);
    },
    [dispatch, toast],
  );

  const handleToggleWishlist = useCallback(
    (product, isWishlisted) => {
      dispatch(toggleWishlist(product));
      if (isWishlisted) toast.info('Removed from wishlist', product.title);
      else toast.success('Saved to wishlist', product.title);
    },
    [dispatch, toast],
  );

  return { handleAddToCart, handleToggleWishlist };
}
