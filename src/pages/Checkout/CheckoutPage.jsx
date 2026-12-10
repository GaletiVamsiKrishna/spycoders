import { useReducer } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { useAuth } from '@/features/auth/AuthContext';
import { clearCart } from '@/features/cart/cartSlice';
import { selectCartItems, selectCartTotals, selectCoupon } from '@/features/cart/cartSelectors';
import { checkoutReducer, initialCheckoutState } from '@/features/checkout/checkoutReducer';
import { CheckoutStepper } from '@/features/checkout/CheckoutStepper';
import { CheckoutSummary } from '@/features/checkout/CheckoutSummary';
import { OrderConfirmation } from '@/features/checkout/OrderConfirmation';
import { PaymentStep } from '@/features/checkout/PaymentStep';
import { ReviewStep } from '@/features/checkout/ReviewStep';
import { ShippingStep } from '@/features/checkout/ShippingStep';
import { usePlaceOrder } from '@/features/orders/orderQueries';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { EXPRESS_SHIPPING_FEE } from '@/utils/pricing';

const round = (value) => Math.round(value * 100) / 100;

/**
 * Multi-step checkout. Each tool has ONE job here:
 *  - useReducer       → which step we're on, saved step data, submit status   [Topic 17]
 *  - React Hook Form  → the fields inside each step (+ Yup validation)        [Topic 9]
 *  - Redux            → the cart items & coupon (read-only here)               [Topic 19]
 *  - useMutation      → sending the order to the "server"                      [Topic 14]
 *  - Context          → who is logged in (pre-fills the address)               [Topic 18]
 */
export default function CheckoutPage() {
  useDocumentTitle('Checkout');
  const { user } = useAuth();
  const items = useSelector(selectCartItems);
  const cartTotals = useSelector(selectCartTotals);
  const coupon = useSelector(selectCoupon);
  const reduxDispatch = useDispatch();
  const toast = useToast();
  const placeOrder = usePlaceOrder();

  // [Topic 17] useReducer(reducer, initialState) → [state, dispatch]
  const [checkout, dispatch] = useReducer(checkoutReducer, initialCheckoutState);

  if (checkout.status === 'success') return <OrderConfirmation order={checkout.order} />;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description="Add some products before checking out."
        action={<Button to="/shop">Go shopping</Button>}
      />
    );
  }

  // Derived: express delivery adds a fee on top of the cart totals.
  const isExpress = checkout.shipping?.deliveryMethod === 'express';
  const totals = isExpress
    ? {
        ...cartTotals,
        shipping: round(cartTotals.shipping + EXPRESS_SHIPPING_FEE),
        total: round(cartTotals.total + EXPRESS_SHIPPING_FEE),
      }
    : cartTotals;

  const shippingDefaults = checkout.shipping ?? {
    fullName: user.name,
    email: user.email,
    phone: user.phone ?? '',
    address: user.address ?? '',
    city: '',
    postalCode: '',
    country: '',
    deliveryMethod: 'standard',
    deliveryNotes: '',
  };

  const canVisit = (step) =>
    step === 'shipping' || (step === 'payment' && checkout.shipping) || (step === 'review' && checkout.payment);

  // [Topic 15] try/catch around an async operation in an event handler.
  async function handlePlaceOrder() {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const order = await placeOrder.mutateAsync({
        userId: user.id,
        items: items.map(({ productId, title, price, quantity, thumbnail }) => ({ productId, title, price, quantity, thumbnail })),
        shipping: checkout.shipping,
        payment: checkout.payment,
        coupon: coupon?.code ?? null,
        totals,
      });
      dispatch({ type: 'SUBMIT_SUCCESS', payload: order });
      reduxDispatch(clearCart());
      toast.success('Order placed!', `Order ${order.id} is confirmed.`);
    } catch (error) {
      dispatch({ type: 'SUBMIT_FAILURE', payload: error.message });
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white">Checkout</h1>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <CheckoutStepper
            currentStep={checkout.step}
            canVisit={canVisit}
            onStepClick={(step) => dispatch({ type: 'GO_TO_STEP', payload: step })}
          />

          {checkout.step === 'shipping' && (
            <ShippingStep
              defaultValues={shippingDefaults}
              onSubmit={(values) => dispatch({ type: 'SAVE_SHIPPING', payload: values })}
            />
          )}
          {checkout.step === 'payment' && (
            <PaymentStep
              defaultMethod={checkout.payment?.method}
              onBack={() => dispatch({ type: 'GO_TO_STEP', payload: 'shipping' })}
              onSubmit={(values) => dispatch({ type: 'SAVE_PAYMENT', payload: values })}
            />
          )}
          {checkout.step === 'review' && (
            <ReviewStep
              shipping={checkout.shipping}
              payment={checkout.payment}
              status={checkout.status}
              error={checkout.error}
              onEditStep={(step) => dispatch({ type: 'GO_TO_STEP', payload: step })}
              onPlaceOrder={handlePlaceOrder}
            />
          )}
        </section>

        <CheckoutSummary items={items} totals={totals} />
      </div>
    </div>
  );
}
