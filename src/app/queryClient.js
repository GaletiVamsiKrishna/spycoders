import { QueryClient } from '@tanstack/react-query';

/**
 * [Topic 14] One QueryClient for the whole app = one shared cache of SERVER state.
 *  - staleTime: how long fetched data is considered "fresh" (no refetch while fresh)
 *  - gcTime:    how long UNUSED data stays in the cache before being garbage-collected
 *  - retry:     how many times a failed query is retried automatically
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});
