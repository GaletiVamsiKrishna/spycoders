import { ApiError } from './apiClient';
import { wait } from './storage';

const COUPONS = {
  SAVE10: { code: 'SAVE10', type: 'percent', value: 10, label: '10% off your order' },
  SPY20: { code: 'SPY20', type: 'percent', value: 20, minSubtotal: 100, label: '20% off orders over $100' },
  FREESHIP: { code: 'FREESHIP', type: 'shipping', value: 0, label: 'Free shipping' },
};

/** Simulates a server-side coupon check (used by the cart's createAsyncThunk). */
export async function validateCoupon(code, subtotal) {
  await wait(700);
  const coupon = COUPONS[code.trim().toUpperCase()];
  if (!coupon) throw new ApiError(`"${code}" is not a valid coupon code.`, 404);
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    throw new ApiError(`${coupon.code} needs a subtotal of at least $${coupon.minSubtotal}.`, 422);
  }
  return coupon;
}
