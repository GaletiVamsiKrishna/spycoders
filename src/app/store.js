import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '@/features/cart/cartSlice';
import wishlistReducer from '@/features/wishlist/wishlistSlice';
import { readJSON, writeJSON } from '@/services/storage';

/**
 * [Topic 19] configureStore combines the slice reducers, adds the thunk middleware
 * (needed for createAsyncThunk) and connects Redux DevTools automatically.
 */
const savedCart = readJSON('cart', null);
const savedWishlist = readJSON('wishlist', null);

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
  },
  // Restore persisted state so the cart & wishlist survive a page refresh.
  preloadedState: {
    ...(savedCart && {
      cart: { items: savedCart.items ?? [], coupon: savedCart.coupon ?? null, couponStatus: 'idle', couponError: null },
    }),
    ...(savedWishlist && { wishlist: { items: savedWishlist.items ?? [] } }),
  },
});

// Persist only the parts we need, and only when they actually changed (reference check).
let previous = store.getState();
store.subscribe(() => {
  const current = store.getState();
  if (current.cart.items !== previous.cart.items || current.cart.coupon !== previous.cart.coupon) {
    writeJSON('cart', { items: current.cart.items, coupon: current.cart.coupon });
  }
  if (current.wishlist.items !== previous.wishlist.items) {
    writeJSON('wishlist', { items: current.wishlist.items });
  }
  previous = current;
});
