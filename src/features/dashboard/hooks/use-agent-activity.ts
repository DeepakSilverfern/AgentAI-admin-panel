'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

export type AgentAction = paths['/v1/agent-centre/actions']['get']['responses'][200]['content']['application/json'][number];

/**
 * Newest agent actions for the dashboard feed. Socket events (approval:requested, agent.step,
 * work_order:*) invalidate it. Most agent runs only notify the resident, so a slow poll keeps
 * the feed moving between events.
 */
export function useAgentActivity(limit = 6) {
  return useQuery({
    queryKey: [...queryKeys.agentActions, { limit }],
    queryFn: async () => {
      const { data, error } = await api.GET('/v1/agent-centre/actions', { params: { query: { limit } } });
      if (error || !data) throw new Error('Couldn’t load agent activity');
      return data;
    },
    refetchInterval: 60_000,
  });
}
