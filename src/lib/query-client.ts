import { QueryClient } from '@tanstack/react-query';

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Socket events invalidate queries, so data does not need aggressive refetching.
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: 1,
      },
    },
  });
}

/** Query keys shared by features and the socket invalidation map. */
export const queryKeys = {
  me: ['me'] as const,
  preferences: ['preferences'] as const,
  dashboard: ['dashboard'] as const,
  approvals: ['approvals'] as const,
  agentCentre: ['agent-centre'] as const,
  policies: ['policies'] as const,
  workOrders: ['work-orders'] as const,
};
