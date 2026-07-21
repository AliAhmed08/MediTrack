import { QueryClient } from "@tanstack/react-query";

/**
 * Single QueryClient instance, shared by the <QueryClientProvider> (for
 * components) and by the Socket.IO listeners in useRealtimeSync.js (which
 * run outside React and need to call invalidateQueries() directly).
 *
 * staleTime > 0 is what gives us "stale-while-revalidate": a query result
 * is shown immediately from cache on every mount/navigation, and only
 * refetched in the background once it's older than staleTime - or
 * immediately, any time a real-time event invalidates it sooner.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: true,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});
