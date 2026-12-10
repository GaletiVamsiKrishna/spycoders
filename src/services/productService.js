import { ApiError, localApi } from './apiClient';
import { wait } from './storage';
import { teachingFlags } from './teachingFlags';

// Small artificial delay so students can actually SEE loading skeletons.
const NETWORK_DELAY_MS = 450;

/**
 * Loads the full catalogue. If the API is unreachable, fall back to the copy
 * bundled with the app (loaded lazily with a dynamic import, so it is only
 * downloaded when needed).
 * Returns { items, source: 'api' | 'fallback' }.
 */
async function loadCatalogue(signal) {
  await wait(NETWORK_DELAY_MS);
  try {
    // [Topic 13] GET + request params + async/await.
    // (Our static mock server ignores params; a real API would use them.)
    const response = await localApi.get('/products.json', { params: { v: 1 }, signal });
    return { items: response.data, source: 'api' };
  } catch (error) {
    if (teachingFlags.get().apiMode === 'fail' || error.name === 'CanceledError') throw error;
    const fallback = await import('@/data/products.json');
    return { items: fallback.default, source: 'fallback' };
  }
}

export async function getProducts({ category, signal } = {}) {
  const { items, source } = await loadCatalogue(signal);
  const filtered = category ? items.filter((product) => product.category === category) : items;
  return { items: filtered, source };
}

export async function getProductById(productId, { signal } = {}) {
  const { items } = await loadCatalogue(signal);
  const product = items.find((item) => String(item.id) === String(productId));
  if (!product) throw new ApiError(`We couldn't find product #${productId}.`, 404);
  return product;
}

export async function getCategories({ signal } = {}) {
  await wait(NETWORK_DELAY_MS / 2);
  try {
    const response = await localApi.get('/categories.json', { signal });
    return response.data;
  } catch (error) {
    if (teachingFlags.get().apiMode === 'fail' || error.name === 'CanceledError') throw error;
    const fallback = await import('@/data/categories.json');
    return fallback.default;
  }
}
