'use client';

import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { connectSocket } from '@/lib/socket';
import { queryKeys } from '@/lib/query-client';

// Work orders also change open-request counts on units and residents.
const workOrderChange: QueryKey[] = [queryKeys.workOrders, queryKeys.dashboard, queryKeys.agentActions, queryKeys.properties, queryKeys.residents];

/** Socket event -> queries to refetch (events documented in docs/api-contract/events.md). */
export const EVENT_INVALIDATIONS: Record<string, QueryKey[]> = {
  // An agent requesting an approval is also an agent-attributed audit action.
  'approval:requested': [queryKeys.approvals, queryKeys.dashboard, queryKeys.agentActions],
  'approval:decided': [queryKeys.approvals, queryKeys.dashboard],
  'agent:updated': [queryKeys.agentCentre],
  'agent.draft_updated': [queryKeys.agentStudio],
  'knowledge:updated': [queryKeys.knowledge,queryKeys.agentStudio],
  'connections:updated': [queryKeys.connections,queryKeys.agentStudio],
  'agent.step': [queryKeys.agentActions],
  'policy:published': [queryKeys.policies],
  'policy.draft_ready': [queryKeys.policies, queryKeys.agentActions],
  'policy.draft_failed': [queryKeys.policies, queryKeys.agentActions],
  'preferences:updated': [queryKeys.preferences],
  'case:updated': [queryKeys.dashboard, queryKeys.properties, queryKeys.residents],
  'move_in:updated': [queryKeys.properties, queryKeys.residents],
  'handoff:opened': [queryKeys.agentCentre, queryKeys.dashboard],
  'work_order:updated': workOrderChange,
  'work_order:assigned': workOrderChange,
  'work_order:missed': workOrderChange,
  'work_order:sla_at_risk': workOrderChange,
  'work_order:reopened': workOrderChange,
  'work_order:closed': workOrderChange,
  'emergency:followup': workOrderChange,
};

export type ConnectionState = 'connecting' | 'connected' | 'disconnected';

/**
 * Opens one socket for the signed-in session and invalidates matching queries on each event.
 * sessionKey (the property id) reconnects after a property switch so the server joins the new rooms.
 */
export function useLiveEvents(socketUrl: string, sessionKey?: string): ConnectionState {
  const qc = useQueryClient();
  const [state, setState] = useState<ConnectionState>('connecting');

  useEffect(() => {
    const socket = connectSocket(socketUrl);
    socket.on('connect', () => setState('connected'));
    socket.on('disconnect', () => setState('disconnected'));
    socket.on('connect_error', () => setState('disconnected'));
    socket.onAny((event: string) => {
      for (const key of EVENT_INVALIDATIONS[event] ?? []) void qc.invalidateQueries({ queryKey: key });
    });
    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [socketUrl, sessionKey, qc]);

  return state;
}
