'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

export type WorkOrder = paths['/v1/work-orders']['get']['responses'][200]['content']['application/json'][number];
export type Technician = paths['/v1/maintenance/technicians']['get']['responses'][200]['content']['application/json'][number];
export type RiskReview = paths['/v1/maintenance/risk-review']['post']['responses'][200]['content']['application/json'];
export type RiskItem = RiskReview['items'][number];

/** GET /v1/work-orders: newest first, with technician, SLA state and reassignment suggestions. work_order:* events invalidate it. */
export function useWorkOrders() {
  return useQuery({
    queryKey: queryKeys.workOrders,
    queryFn: async () => unwrap(await api.GET('/v1/work-orders'), 'Couldn’t load work orders'),
  });
}

/** GET /v1/maintenance/technicians: skills, building, shift and open jobs. Shares the work-orders key prefix. */
export function useTechnicians() {
  return useQuery({
    queryKey: queryKeys.technicians,
    queryFn: async () => unwrap(await api.GET('/v1/maintenance/technicians'), 'Couldn’t load technicians'),
  });
}

/** POST /v1/maintenance/risk-review: the Work Order agent's review. It recommends; the supervisor decides. */
export function useRiskReview() {
  return useMutation({
    mutationFn: async () => unwrap(await api.POST('/v1/maintenance/risk-review'), 'Couldn’t run the risk review'),
  });
}

/** POST /v1/work-orders/{id}/reassign with the backend's suggestion. The backend tells the resident and audits it. */
export function useReassign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, staffId, visitWindow }: { id: string; staffId: string; visitWindow: string }) =>
      unwrap(await api.POST('/v1/work-orders/{id}/reassign', { params: { path: { id } }, body: { staffId, visitWindow } }), 'Couldn’t reassign the work order'),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.workOrders });
      void qc.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}
