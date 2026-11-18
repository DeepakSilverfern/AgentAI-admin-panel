'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

export type Approval = paths['/v1/approvals']['get']['responses'][200]['content']['application/json'][number];
export type Decision = 'approve' | 'reject';

/**
 * GET /v1/approvals: every approval at this property that this user may decide, newest first.
 * The backend narrows the list by role (community managers see renovations only).
 * approval:requested / approval:decided socket events invalidate it.
 */
export function useApprovals() {
  return useQuery({
    queryKey: queryKeys.approvals,
    queryFn: async () => unwrap(await api.GET('/v1/approvals'), 'Couldn’t load approvals'),
  });
}

/**
 * POST /v1/approvals/{id}/decide. The backend records the decision, updates the resident's case or
 * visitor pass, messages the resident and audits it; here we only refresh what we show.
 */
export function useDecideApproval() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, decision }: { id: string; decision: Decision }) =>
      unwrap(await api.POST('/v1/approvals/{id}/decide', { params: { path: { id } }, body: { decision } }), 'Couldn’t save the decision'),
    onSuccess: (decided) => {
      qc.setQueryData<Approval[]>(queryKeys.approvals, (rows) => rows?.map((a) => (a.id === decided.id ? { ...a, ...decided } : a)));
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.approvals });
      void qc.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}
