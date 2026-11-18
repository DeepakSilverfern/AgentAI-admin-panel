'use client';

import { useAgentActions, type AgentAction } from '@/hooks/use-agent-actions';

export type { AgentAction };

/** Newest agent actions for the dashboard feed (shared query: see useAgentActions). */
export function useAgentActivity(limit = 6) {
  return useAgentActions({ limit });
}
