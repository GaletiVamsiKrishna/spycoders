import axios from 'axios';
import { readJSON } from './storage';
import { teachingFlags } from './teachingFlags';

/**
 * [Topic 13] Centralised Axios instances.
 *  - localApi  → same-origin mock REST API (files in public/api, generated from src/data)
 *  - remoteApi → DummyJSON, a free public test API used for real POST requests
 */
export const localApi = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { Accept: 'application/json' },
});

export const remoteApi = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 8000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

/** A predictable error shape for the whole app: { message, status }. */
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// [Topic 13] Request interceptor: runs before every request leaves the browser.
function attachHeaders(config) {
  const session = readJSON('session', null);
  if (session?.token) {
    // Demo token only — real apps get this from a real auth server.
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  config.headers['X-Client'] = 'spycoders-web';
  if (teachingFlags.get().apiMode !== 'normal') {
    // Teaching Panel: pretend the network is down.
    return Promise.reject(new ApiError('Simulated network failure (Teaching Panel).', 503));
  }
  return config;
}

// [Topic 13] Response interceptor: turn any Axios error into an ApiError.
function normaliseError(error) {
  if (error instanceof ApiError || axios.isCancel(error)) return Promise.reject(error);
  const status = error.response?.status ?? 0;
  const message =
    error.response?.data?.message ??
    (error.code === 'ECONNABORTED'
      ? 'The request timed out.'
      : 'Network error. Please check your connection.');
  return Promise.reject(new ApiError(message, status));
}

for (const instance of [localApi, remoteApi]) {
  instance.interceptors.request.use(attachHeaders);
  instance.interceptors.response.use((response) => response, normaliseError);
}
