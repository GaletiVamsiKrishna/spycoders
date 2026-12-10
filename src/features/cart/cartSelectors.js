import { createSelector } from '@reduxjs/toolkit';
import { calculateCartTotals } from '@/utils/pricing';

export const selectCartItems = (state) => state.cart.items;
export const selectCoupon = (state) => state.cart.coupon;
export const selectCouponStatus = (state) => state.cart.couponStatus;
export const selectCouponError = (state) => state.cart.couponError;

/**
 * Totals are DERIVED (never stored). createSelector memoises the result, so the
 * calculation only re-runs when the items or coupon actually change.
 */
export const selectCartTotals = createSelector([selectCartItems, selectCoupon], (items, coupon) =>
  calculateCartTotals(items, coupon),
);

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartQuantityById = (state, productId) =>
  state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;
