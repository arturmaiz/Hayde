import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => console.error('[query]', error),
  }),
  mutationCache: new MutationCache({
    onError: (error) => console.error('[mutation]', error),
  }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 24 * 60 * 60_000,
      retry: (count, error) =>
        count < 2 && !(error instanceof Error && /not signed in|unauthorized/i.test(error.message)),
      refetchOnWindowFocus: true,
    },
    mutations: { retry: 0 },
  },
});
