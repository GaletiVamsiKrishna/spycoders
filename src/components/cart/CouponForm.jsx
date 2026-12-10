import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TicketPercent, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { applyCoupon, removeCoupon } from '@/features/cart/cartSlice';
import { selectCoupon, selectCouponError, selectCouponStatus } from '@/features/cart/cartSelectors';
import { useToast } from '@/context/ToastContext';

/**
 * [Topic 19] Dispatches the `applyCoupon` createAsyncThunk and renders its lifecycle:
 *   pending → button spinner, rejected → error message, fulfilled → applied coupon chip.
 * [Topic 15] `.unwrap()` turns the thunk result back into a normal promise, so we can use
 *            try/catch in this async event handler.
 */
export function CouponForm() {
  const dispatch = useDispatch();
  const toast = useToast();
  const coupon = useSelector(selectCoupon);
  const status = useSelector(selectCouponStatus);
  const error = useSelector(selectCouponError);
  const [code, setCode] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (!code.trim()) return;
    try {
      const applied = await dispatch(applyCoupon(code)).unwrap();
      toast.success('Coupon applied', applied.label);
      setCode('');
    } catch {
      // The error message is already in Redux state (couponError) and shown below.
    }
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <span className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
          <TicketPercent className="size-4" aria-hidden="true" />
          <strong>{coupon.code}</strong> — {coupon.label}
        </span>
        <button type="button" onClick={() => dispatch(removeCoupon())} className="rounded p-1 text-emerald-700 hover:bg-emerald-100" aria-label="Remove coupon">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="coupon-code" className="text-sm font-medium">
        Coupon code
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id="coupon-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Try SAVE10, SPY20, FREESHIP"
          aria-invalid={status === 'failed'}
          aria-describedby={error ? 'coupon-error' : undefined}
          className="h-10 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 text-sm uppercase placeholder:normal-case dark:border-slate-600 dark:bg-slate-900"
        />
        <Button type="submit" variant="outline" isLoading={status === 'loading'} disabled={!code.trim()}>
          Apply
        </Button>
      </div>
      {status === 'failed' && error && (
        <p id="coupon-error" className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
