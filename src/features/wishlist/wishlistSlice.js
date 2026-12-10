import { createSlice } from '@reduxjs/toolkit';

/**
 * [Topic 19] Wishlist slice.
 * Unlike cartSlice (which uses Immer-style "mutations"), these reducers RETURN brand-new
 * arrays with spread/filter — the classic immutable update style — so students can
 * compare both approaches. Both are correct inside createSlice.
 */
const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [] }, // [{ id, title, price, discountPercentage, thumbnail, rating, stock, category }]
  reducers: {
    toggleWishlist(state, action) {
      const product = action.payload;
      const exists = state.items.some((item) => item.id === product.id);
      const snapshot = {
        id: product.id,
        title: product.title,
        price: product.price,
        discountPercentage: product.discountPercentage,
        thumbnail: product.thumbnail,
        rating: product.rating,
        reviewCount: product.reviewCount,
        stock: product.stock,
        category: product.category,
      };
      return {
        ...state,
        items: exists
          ? state.items.filter((item) => item.id !== product.id) // remove → new array
          : [snapshot, ...state.items], // add → new array
      };
    },
    removeFromWishlist(state, action) {
      return { ...state, items: state.items.filter((item) => item.id !== action.payload) };
    },
    clearWishlist() {
      return { items: [] };
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;

export const selectWishlistItems = (state) => state.wishlist.items;
export const selectWishlistCount = (state) => state.wishlist.items.length;
export const selectIsWishlisted = (state, productId) =>
  state.wishlist.items.some((item) => item.id === productId);

export default wishlistSlice.reducer;
