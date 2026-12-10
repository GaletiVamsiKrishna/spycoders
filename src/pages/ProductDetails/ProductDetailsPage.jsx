import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronRight, Heart, PackageX, RotateCcw, ShieldCheck, ShoppingCart, Truck, Zap } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Price } from '@/components/common/Price';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { Rating } from '@/components/common/Rating';
import { Skeleton } from '@/components/common/Skeleton';
import { selectCartQuantityById } from '@/features/cart/cartSelectors';
import { useCategories, useProduct } from '@/features/products/productQueries';
import { useProductActions } from '@/features/products/useProductActions';
import { selectIsWishlisted } from '@/features/wishlist/wishlistSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useTeachingFlags } from '@/hooks/useTeachingFlags';
import { cn } from '@/utils/cn';
import { ProductGallery } from './ProductGallery';
import { RelatedProducts } from './RelatedProducts';

function ProductDetailsSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2" role="status" aria-label="Loading product">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

/**
 * /product/:productId
 * [Topic 6] useParams() reads :productId from the URL.
 * key={productId}: going from one product to another (e.g. via "You may also like") keeps
 * the SAME route, so React would keep the old component state (the quantity!). A different
 * key tells React it is a different component instance → its state starts fresh.
 */
export default function ProductDetailsPage() {
  const { productId } = useParams();
  return <ProductDetails key={productId} productId={productId} />;
}

/**
 * [Topic 6]  useNavigate() sends the user to the cart after "Buy now".
 * [Topic 7]  `quantity` is local state, clamped between 1 and the stock still available.
 * [Topic 15] Teaching Panel "Crash product page" throws during render → ErrorBoundary.
 */
function ProductDetails({ productId }) {
  const navigate = useNavigate();
  const { data: product, isPending, isError, error, refetch, isFetching } = useProduct(productId);
  const [quantity, setQuantity] = useState(1);
  const { handleAddToCart, handleToggleWishlist } = useProductActions();
  const isWishlisted = useSelector((state) => selectIsWishlisted(state, Number(productId)));
  const quantityInCart = useSelector((state) => selectCartQuantityById(state, Number(productId)));
  const { data: categories } = useCategories();
  const { crashProductPage } = useTeachingFlags();
  useDocumentTitle(product?.title ?? 'Product');

  if (crashProductPage) {
    // Simulated rendering bug — caught by the nearest <ErrorBoundary> in RootLayout.
    throw new Error('Simulated render crash in ProductDetailsPage (Teaching Panel).');
  }

  if (isPending) return <ProductDetailsSkeleton />;

  if (isError) {
    return error.status === 404 ? (
      <EmptyState icon={PackageX} title="Product not found" description={error.message} action={<Button to="/shop">Continue shopping</Button>} />
    ) : (
      <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
    );
  }

  const isOutOfStock = product.stock === 0;
  const maxQuantity = Math.max(1, product.stock - quantityInCart);
  const isLowStock = product.stock > 0 && product.stock <= 10;

  function handleQuantityChange(next) {
    // Clamp between 1 and what's still available.
    setQuantity(Math.max(1, Math.min(next, maxQuantity)));
  }

  function handleBuyNow() {
    handleAddToCart(product, quantity);
    navigate('/cart');
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-700">Home</Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <Link to={`/category/${product.category}`} className="hover:text-brand-700">
          {categories?.find((category) => category.slug === product.category)?.name ?? 'Category'}
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="line-clamp-1 text-slate-800 dark:text-slate-200" aria-current="page">{product.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <ProductGallery images={product.images} title={product.title} />

        <div>
          <p className="text-sm font-medium text-brand-700 dark:text-brand-500">{product.brand}</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">{product.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Rating value={product.rating} count={product.reviewCount} size="md" />
            {product.isBestSeller && <Badge tone="amber">Best Seller</Badge>}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <Price product={product} size="lg" />
            {product.discountPercentage > 0 && <Badge tone="red">Save {product.discountPercentage}%</Badge>}
          </div>

          {/* [Topic 5] Stock status: three different outputs from one value */}
          <p
            className={cn(
              'mt-2 text-sm font-medium',
              isOutOfStock ? 'text-red-600' : isLowStock ? 'text-amber-600' : 'text-emerald-600',
            )}
          >
            {isOutOfStock ? 'Out of stock' : isLowStock ? `Only ${product.stock} left — order soon` : 'In stock'}
          </p>

          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">{product.description}</p>

          {!isOutOfStock && (
            <div className="mt-6 flex items-center gap-3">
              <QuantityStepper value={quantity} onChange={handleQuantityChange} max={maxQuantity} />
              {quantityInCart > 0 && <span className="text-sm text-slate-500">{quantityInCart} already in cart</span>}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => handleAddToCart(product, quantity)} disabled={isOutOfStock || quantityInCart >= product.stock} className="flex-1 sm:flex-none">
              <ShoppingCart className="size-5" aria-hidden="true" />
              {isOutOfStock ? 'Out of stock' : 'Add to cart'}
            </Button>
            {!isOutOfStock && (
              <Button size="lg" variant="outline" onClick={handleBuyNow} disabled={quantityInCart >= product.stock}>
                <Zap className="size-5" aria-hidden="true" /> Buy now
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              onClick={() => handleToggleWishlist(product, isWishlisted)}
              aria-pressed={isWishlisted}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={cn('size-5', isWishlisted && 'fill-red-500 text-red-500')} aria-hidden="true" />
            </Button>
          </div>

          <ul className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
            <li className="flex items-center gap-2"><Truck className="size-5 text-brand-700" aria-hidden="true" /> Free shipping over $50</li>
            <li className="flex items-center gap-2"><RotateCcw className="size-5 text-brand-700" aria-hidden="true" /> 30-day returns</li>
            <li className="flex items-center gap-2"><ShieldCheck className="size-5 text-brand-700" aria-hidden="true" /> Secure checkout</li>
          </ul>
        </div>
      </div>

      <RelatedProducts product={product} />
    </div>
  );
}
