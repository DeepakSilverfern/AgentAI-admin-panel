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
  agentStudio: ['agent-studio'] as const,
  knowledge: ['knowledge'] as const,
  connections: ['connections'] as const,
  /** Prefixed by agentCentre, so invalidating agentCentre also refreshes the feed. */
  agentActions: ['agent-centre', 'actions'] as const,
  policies: ['policies'] as const,
  workOrders: ['work-orders'] as const,
  /** Prefixed by workOrders, so work order events also refresh technician workload. */
  technicians: ['work-orders', 'technicians'] as const,
  /** Audit log pages, keyed further by filters. Not invalidated by socket events, so pages don't shift while reading. */
  audit: ['audit'] as const,
  /** Buildings, units and unit detail; every key starts with this so one invalidation refreshes them all. */
  properties: ['properties'] as const,
  /** Resident list and profiles. */
  residents: ['residents'] as const,
};
