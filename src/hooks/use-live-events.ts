'use client';

import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { connectSocket } from '@/lib/socket';
import { queryKeys } from '@/lib/query-client';

/** Socket event -> queries to refetch (events documented in docs/api-contract/events.md). */
export const EVENT_INVALIDATIONS: Record<string, QueryKey[]> = {
  'approval:requested': [queryKeys.approvals, queryKeys.dashboard],
  'approval:decided': [queryKeys.approvals, queryKeys.dashboard],
  'agent:updated': [queryKeys.agentCentre],
  'policy:published': [queryKeys.policies],
  'policy.draft_ready': [queryKeys.policies],
  'preferences:updated': [queryKeys.preferences],
  'case:updated': [queryKeys.dashboard],
  'handoff:opened': [queryKeys.agentCentre, queryKeys.dashboard],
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
