import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getOrders, placeOrder } from '@/services/orderService';

export const orderKeys = {
  all: ['orders'],
  list: (userId) => ['orders', 'list', userId],
};

/** [Topic 14] useQuery: the signed-in user's order history (cached per user). */
export function useOrders(userId) {
  return useQuery({
    queryKey: orderKeys.list(userId),
    queryFn: () => getOrders(userId),
    enabled: Boolean(userId), // don't run until we know who the user is
    staleTime: 0, // always refetch in the background when the Orders page opens
  });
}

/**
 * [Topic 14] useMutation: sends data to the server (place an order).
 * On success we INVALIDATE every 'orders' query → React Query refetches the order
 * history, so the new order appears on the Orders page without manual state updates.
 */
export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: placeOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
