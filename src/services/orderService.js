/**
 * Orders are stored in localStorage (our pretend database).
 * Placing an order ALSO sends a real POST request to DummyJSON so students can see
 * a request/response in the Network tab.
 * DEMO CHECKOUT — no payment is ever processed.
 */
import { ApiError, remoteApi } from './apiClient';
import { readJSON, wait, writeJSON } from './storage';
import { teachingFlags } from './teachingFlags';

export const ORDER_STEPS = [
  { key: 'placed', label: 'Order placed', afterMinutes: 0 },
  { key: 'packed', label: 'Packed', afterMinutes: 2 },
  { key: 'shipped', label: 'Shipped', afterMinutes: 15 },
  { key: 'out-for-delivery', label: 'Out for delivery', afterMinutes: 60 * 6 },
  { key: 'delivered', label: 'Delivered', afterMinutes: 60 * 24 },
];

/** Status is DERIVED from the order's age, so it "progresses" without a backend. */
export function getOrderProgress(order, now = Date.now()) {
  const minutes = (now - new Date(order.createdAt).getTime()) / 60000;
  const currentIndex = ORDER_STEPS.reduce(
    (index, step, i) => (minutes >= step.afterMinutes ? i : index),
    0,
  );
  return { currentIndex, status: ORDER_STEPS[currentIndex] };
}

function seedOrders() {
  const createdAt = new Date(Date.now() - 1000 * 60 * 90).toISOString(); // 90 minutes ago
  return [
    {
      id: 'SC-100245',
      userId: 'u-demo',
      createdAt,
      items: [
        { productId: 3, title: 'Wireless Earbuds', price: 109.19, quantity: 1, thumbnail: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp' },
      ],
      shipping: { fullName: 'Demo Student', city: 'Hyderabad', address: '42 React Street, Hooks Nagar', method: 'standard' },
      payment: { method: 'cod' },
      totals: { itemCount: 1, subtotal: 109.19, discount: 0, shipping: 0, tax: 8.74, total: 117.93 },
      remoteRef: null,
    },
  ];
}

function readOrders() {
  const orders = readJSON('orders', null);
  if (orders) return orders;
  const seeded = seedOrders();
  writeJSON('orders', seeded);
  return seeded;
}

/** Orders don't hit the network, so the Teaching Panel's "fail" mode is applied here. */
function simulateNetwork() {
  if (teachingFlags.get().apiMode === 'fail') {
    throw new ApiError('Simulated network failure (Teaching Panel).', 503);
  }
}

const abortIfNeeded = (signal) => {
  if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError');
};

export async function getOrders(userId) {
  await wait(400);
  simulateNetwork();
  return readOrders()
    .filter((order) => order.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrderById(orderId, { signal } = {}) {
  await wait(600);
  abortIfNeeded(signal);
  simulateNetwork();
  const order = readOrders().find((o) => o.id === orderId.trim().toUpperCase());
  if (!order) throw new ApiError(`No order found with number "${orderId}".`, 404);
  return order;
}

export async function placeOrder(orderDraft) {
  await wait(500);

  // [Topic 13] Real POST request with a JSON body.
  let remoteRef = null;
  try {
    const { data } = await remoteApi.post('/carts/add', {
      userId: 1,
      products: orderDraft.items.map((item) => ({ id: item.productId, quantity: item.quantity })),
    });
    remoteRef = data.id;
  } catch (error) {
    // In "fail" mode we surface the error; otherwise we still save the order locally.
    if (teachingFlags.get().apiMode === 'fail') {
      throw new ApiError('We could not place your order. Please try again.', error.status);
    }
  }

  const order = {
    ...orderDraft,
    id: `SC-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toISOString(),
    remoteRef,
  };
  writeJSON('orders', [order, ...readOrders()]);
  return order;
}
