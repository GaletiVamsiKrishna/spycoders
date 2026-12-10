import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Lock, ShoppingCart, Trash2, Truck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { CartLine } from '@/components/cart/CartLine';
import { CouponForm } from '@/components/cart/CouponForm';
import { OrderTotals } from '@/components/cart/OrderTotals';
import { clearCart, removeFromCart, updateQuantity } from '@/features/cart/cartSlice';
import { selectCartItems, selectCartTotals } from '@/features/cart/cartSelectors';
import { useCurrency } from '@/context/PreferencesContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { FREE_SHIPPING_THRESHOLD } from '@/utils/pricing';

/**
 * [Topic 19] Redux Toolkit in action: useSelector reads items + derived totals,
 * useDispatch sends updateQuantity / removeFromCart / clearCart actions.
 */
export default function CartPage() {
  useDocumentTitle('Cart');
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const dispatch = useDispatch();
  const toast = useToast();
  const formatPrice = useCurrency();

  // What the confirm dialog is about: null (closed), an item, or 'all'.
  const [pendingRemoval, setPendingRemoval] = useState(null);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description="Looks like you haven't added anything yet. Let's fix that!"
        action={<Button to="/shop">Continue shopping</Button>}
      />
    );
  }

  function confirmRemoval() {
    if (pendingRemoval === 'all') {
      dispatch(clearCart());
      toast.info('Cart cleared');
    } else {
      dispatch(removeFromCart(pendingRemoval.productId));
      toast.info('Removed from cart', pendingRemoval.title);
    }
    setPendingRemoval(null);
  }

  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  const freeShippingProgress = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div>
      <h1 className="mb-5 text-2xl font-bold text-slate-900 dark:text-white">Shopping Cart</h1>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-label="Cart items" className="rounded-lg border border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {items.map((item) => (
              <CartLine
                key={item.productId}
                item={item}
                onQuantityChange={(productId, quantity) => dispatch(updateQuantity({ productId, quantity }))}
                onRemove={setPendingRemoval}
              />
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-3 dark:border-slate-800">
            <Button to="/shop" variant="ghost" size="sm">
              <ArrowLeft className="size-4" aria-hidden="true" /> Continue shopping
            </Button>
            <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setPendingRemoval('all')}>
              <Trash2 className="size-4" aria-hidden="true" /> Clear cart
            </Button>
          </div>
        </section>

        <aside className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-5 xl:sticky xl:top-[calc(var(--header-height,0px)+1rem)] dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold text-slate-900 dark:text-white">Order Summary</h2>
          <div className="rounded-md bg-brand-50 p-3 text-sm dark:bg-slate-800">
            <p className="flex items-center gap-2 text-brand-800 dark:text-brand-200">
              <Truck className="size-4" aria-hidden="true" />
              {amountToFreeShipping > 0 ? (
                <span>Add <strong>{formatPrice(amountToFreeShipping)}</strong> more for free shipping</span>
              ) : (
                <span>You&apos;ve unlocked <strong>free shipping</strong>!</span>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100 dark:bg-slate-700" role="progressbar" aria-valuenow={Math.round(freeShippingProgress)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
              <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${freeShippingProgress}%` }} />
            </div>
          </div>
          <CouponForm />
          <OrderTotals totals={totals} />
          <Button to="/checkout" size="lg" className="w-full">
            <Lock className="size-4" aria-hidden="true" /> Proceed to Checkout
          </Button>
        </aside>
      </div>

      <ConfirmDialog
        open={pendingRemoval !== null}
        title={pendingRemoval === 'all' ? 'Clear your cart?' : 'Remove this item?'}
        message={pendingRemoval === 'all' ? `All ${totals.itemCount} items will be removed from your cart.` : `"${pendingRemoval?.title}" will be removed from your cart.`}
        confirmLabel="Remove"
        onConfirm={confirmRemoval}
        onCancel={() => setPendingRemoval(null)}
      />
    </div>
  );
}
