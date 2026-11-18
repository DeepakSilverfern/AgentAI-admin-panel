'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

export type AgentAction = paths['/v1/agent-centre/actions']['get']['responses'][200]['content']['application/json'][number];

export interface AgentActionsOptions {
  /** Only this agent's actions; all agents when omitted. */
  agent?: string;
  limit?: number;
  /** Poll interval in ms. Most agent runs only notify the resident, so a slow poll keeps feeds moving between events. */
  refetchInterval?: number;
}

/**
 * GET /v1/agent-centre/actions: agent runs and agent-attributed audit actions, newest first, with steps and
 * sources. Used by the dashboard feed and the AI Agent Centre. approval:requested, agent.step and work_order:*
 * socket events invalidate it.
 */
export function useAgentActions({ agent, limit = 30, refetchInterval = 60_000 }: AgentActionsOptions = {}) {
  return useQuery({
    queryKey: [...queryKeys.agentActions, { agent: agent ?? null, limit }],
    queryFn: async () =>
      unwrap(await api.GET('/v1/agent-centre/actions', { params: { query: { limit, ...(agent ? { agent } : {}) } } }), 'Couldn’t load agent activity'),
    refetchInterval,
  });
}
