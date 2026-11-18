'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-client';

/** GET /v1/dashboard: live counts and urgent / at-risk lists. Invalidated by socket events. */
export function useDashboard(enabled = true) {
  return useQuery({
    queryKey: queryKeys.dashboard,
    enabled,
    queryFn: async () => {
      const { data, error } = await api.GET('/v1/dashboard');
      if (error || !data) throw new Error('Couldn’t load the dashboard');
      return data;
    },
  });
}
