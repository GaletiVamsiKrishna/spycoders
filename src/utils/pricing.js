export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_FEE = 4.99;
export const TAX_RATE = 0.08;
export const EXPRESS_SHIPPING_FEE = 9.99;

const round = (value) => Math.round(value * 100) / 100;

/** Price after the product's own discount. */
export function getFinalPrice(product) {
  if (!product.discountPercentage) return product.price;
  return round(product.price * (1 - product.discountPercentage / 100));
}

/**
 * Derives every cart total from the cart lines + applied coupon.
 * Totals are DERIVED values: they are calculated, never stored in state.
 */
export function calculateCartTotals(items, coupon = null) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = round(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const discount = coupon?.type === 'percent' ? round((subtotal * coupon.value) / 100) : 0;
  const qualifiesForFreeShipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || coupon?.type === 'shipping';
  const shipping = itemCount === 0 || qualifiesForFreeShipping ? 0 : SHIPPING_FEE;
  const tax = round((subtotal - discount) * TAX_RATE);
  const total = round(subtotal - discount + shipping + tax);
  return { itemCount, subtotal, discount, shipping, tax, total };
}
