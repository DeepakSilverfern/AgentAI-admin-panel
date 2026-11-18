'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

export type Approval = paths['/v1/approvals']['get']['responses'][200]['content']['application/json'][number];

/**
 * GET /v1/approvals narrowed to Pending. The backend already limits the list to approvals this user
 * can decide, and counts.approvalsWaiting is the same filter, so the list and the KPI agree.
 * Shares the approvals cache key, so approval:requested / approval:decided refresh it.
 */
export function usePendingApprovals() {
  return useQuery({
    queryKey: queryKeys.approvals,
    queryFn: async () => {
      const { data, error } = await api.GET('/v1/approvals');
      if (error || !data) throw new Error('Couldn’t load approvals');
      return data;
    },
    select: (rows): Approval[] => rows.filter((a) => a.status === 'Pending'),
  });
}
