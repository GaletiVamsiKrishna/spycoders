import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { Price } from '@/components/common/Price';
import { Rating } from '@/components/common/Rating';
import { addToCart } from '@/features/cart/cartSlice';
import { clearWishlist, removeFromWishlist, selectWishlistItems } from '@/features/wishlist/wishlistSlice';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

/**
 * [Topic 19] Reads the wishlist with useSelector and changes it with useDispatch.
 * [Topic 5]  Empty state when there is nothing saved.
 */
export default function WishlistPage() {
  useDocumentTitle('Wishlist');
  const items = useSelector(selectWishlistItems);
  const dispatch = useDispatch();
  const toast = useToast();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  function handleMoveToCart(item) {
    dispatch(addToCart(item));
    dispatch(removeFromWishlist(item.id));
    toast.success('Moved to cart', item.title);
  }

  function handleRemove(item) {
    dispatch(removeFromWishlist(item.id));
    toast.info('Removed from wishlist', item.title);
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Tap the heart on any product to save it here for later."
        action={<Button to="/shop">Discover products</Button>}
      />
    );
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          My Wishlist <span className="text-base font-normal text-slate-500">({items.length})</span>
        </h1>
        <Button variant="ghost" size="sm" onClick={() => setIsConfirmOpen(true)}>
          <Trash2 className="size-4" aria-hidden="true" /> Clear all
        </Button>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <Link to={`/product/${item.id}`} className="block aspect-square overflow-hidden rounded-md bg-slate-50 dark:bg-slate-800">
              <ImageWithFallback src={item.thumbnail} alt={item.title} className="size-full object-contain" />
            </Link>
            <Link to={`/product/${item.id}`} className="mt-3 line-clamp-2 text-sm font-medium hover:text-brand-700">
              {item.title}
            </Link>
            <div className="mt-1"><Rating value={item.rating} count={item.reviewCount} /></div>
            <Price product={item} className="mt-2" />
            <div className="mt-auto flex gap-2 pt-3">
              <Button size="sm" className="flex-1" onClick={() => handleMoveToCart(item)} disabled={item.stock === 0}>
                <ShoppingCart className="size-4" aria-hidden="true" />
                {item.stock === 0 ? 'Out of stock' : 'Move to cart'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleRemove(item)} aria-label={`Remove ${item.title} from wishlist`}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Clear your wishlist?"
        message={`All ${items.length} saved products will be removed.`}
        confirmLabel="Clear wishlist"
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          dispatch(clearWishlist());
          setIsConfirmOpen(false);
          toast.info('Wishlist cleared');
        }}
      />
    </div>
  );
}
