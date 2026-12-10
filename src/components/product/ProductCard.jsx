import { memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { Price } from '@/components/common/Price';
import { Rating } from '@/components/common/Rating';
import { useRenderCount } from '@/hooks/useRenderCount';
import { useTeachingFlags } from '@/hooks/useTeachingFlags';
import { cn } from '@/utils/cn';

/**
 * [Topic 3/4] A reusable presentational component: everything it shows comes from props.
 * [Topic 21] Wrapped in React.memo → it re-renders only when its props change
 * (shallow comparison). Typing in the Shop search box re-renders the page, but cards whose
 * product / isWishlisted / callbacks did not change are skipped.
 * Turn on "Show render counts" in the Teaching Panel to see it.
 */
function ProductCard({ product, isWishlisted = false, onAddToCart, onToggleWishlist }) {
  const navigate = useNavigate();
  const renderBadgeRef = useRenderCount();
  const { showRenderCounts } = useTeachingFlags();
  const isOutOfStock = product.stock === 0;

  // [Topic 8] Event propagation: clicking anywhere on the card opens the product…
  function handleCardClick() {
    navigate(`/product/${product.id}`);
  }

  // …but the action buttons live INSIDE the card. Without stopPropagation() the click
  // would "bubble up" to the card and ALSO navigate away.
  function handleAddClick(event) {
    event.stopPropagation();
    onAddToCart(product);
  }

  function handleWishlistClick(event) {
    event.stopPropagation();
    onToggleWishlist(product, isWishlisted);
  }

  return (
    <article
      onClick={handleCardClick}
      className="group relative flex cursor-pointer flex-col rounded-lg border border-slate-200 bg-white p-3 transition hover:border-brand-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-800"
    >
      {/* JSX expressions + conditional rendering of badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col items-start gap-1">
        {product.discountPercentage > 0 && <Badge tone="red">-{product.discountPercentage}%</Badge>}
        {product.isBestSeller && <Badge tone="amber">Best Seller</Badge>}
        {isOutOfStock && <Badge tone="slate">Out of stock</Badge>}
      </div>

      <button
        type="button"
        onClick={handleWishlistClick}
        aria-pressed={isWishlisted}
        aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
        className="absolute top-2 right-2 z-10 grid size-8 place-items-center rounded-full bg-white/90 text-slate-500 shadow-sm hover:text-red-500 dark:bg-slate-800/90"
      >
        <Heart className={cn('size-4', isWishlisted && 'fill-red-500 text-red-500')} />
      </button>

      <div className="aspect-square overflow-hidden rounded-md bg-slate-50 dark:bg-slate-800">
        <ImageWithFallback
          src={product.thumbnail}
          alt={product.title}
          className={cn('size-full object-contain transition duration-300 group-hover:scale-105', isOutOfStock && 'opacity-50')}
        />
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="line-clamp-2 min-h-10 text-sm font-medium text-slate-800 dark:text-slate-100">
          {/* A real link too, so keyboard & screen-reader users can open the product */}
          <Link to={`/product/${product.id}`} onClick={(event) => event.stopPropagation()} className="hover:text-brand-700">
            {product.title}
          </Link>
        </h3>
        <div className="mt-1">
          <Rating value={product.rating} count={product.reviewCount} />
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price product={product} />
          <button
            type="button"
            onClick={handleAddClick}
            disabled={isOutOfStock}
            aria-label={`Add ${product.title} to cart`}
            className="grid size-8 shrink-0 place-items-center rounded-md border border-brand-200 text-brand-700 hover:bg-brand-700 hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent dark:border-brand-800 dark:text-brand-200"
          >
            <ShoppingCart className="size-4" />
          </button>
        </div>
      </div>

      {showRenderCounts && (
        <span ref={renderBadgeRef} className="absolute bottom-1 left-1 rounded bg-fuchsia-600 px-1.5 py-0.5 font-mono text-[10px] text-white">
          renders: …
        </span>
      )}
    </article>
  );
}

export default memo(ProductCard);
