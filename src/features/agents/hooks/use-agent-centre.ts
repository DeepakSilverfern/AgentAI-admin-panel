'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

type AgentCentreResponse = paths['/v1/agent-centre']['get']['responses'][200]['content']['application/json'];
export type AgentStatus = AgentCentreResponse['agents'][number];
export type AgentException = AgentCentreResponse['exceptions'][number];

/**
 * GET /v1/agent-centre: each agent's status and stats, plus open exceptions and handoffs.
 * agent:updated and handoff:opened socket events invalidate it.
 */
export function useAgentCentre() {
  return useQuery({
    queryKey: queryKeys.agentCentre,
    queryFn: async () => unwrap(await api.GET('/v1/agent-centre'), 'Couldn’t load the agents'),
  });
}

/**
 * PATCH /v1/agents/{id}: pause or resume an agent. A paused agent's requests go to the concierge desk;
 * the backend audits it and emits agent:updated to other admins.
 */
export function useSetAgentActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) =>
      unwrap(await api.PATCH('/v1/agents/{id}', { params: { path: { id } }, body: { active } }), active ? 'Couldn’t resume the agent' : 'Couldn’t pause the agent'),
    onSuccess: (updated) => {
      qc.setQueryData<AgentCentreResponse>(queryKeys.agentCentre, (prev) =>
        prev ? { ...prev, agents: prev.agents.map((a) => (a.id === updated.id ? { ...a, active: updated.active } : a)) } : prev,
      );
    },
    // Exact: the actions feed shares this key prefix and doesn't change on pause.
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.agentCentre, exact: true }),
  });
}
