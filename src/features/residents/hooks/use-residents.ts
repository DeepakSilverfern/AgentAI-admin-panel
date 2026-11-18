'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { ApiError, isNotFound } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

export type ResidentSummary = paths['/v1/residents']['get']['responses'][200]['content']['application/json'][number];
export type ResidentProfile = paths['/v1/residents/{id}']['get']['responses'][200]['content']['application/json'];

/** Residents of the signed-in property; the backend searches name, email and unit code. */
export function useResidents(q: string) {
  const query = { q: q.trim() || undefined };
  return useQuery({
    queryKey: [...queryKeys.residents, 'list', query],
    queryFn: async () => {
      const { data, error } = await api.GET('/v1/residents', { params: { query } });
      if (error || !data) throw new Error('Couldn’t load residents');
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useResident(id: string) {
  return useQuery({
    queryKey: [...queryKeys.residents, 'profile', id],
    queryFn: async () => {
      const { data, error, response } = await api.GET('/v1/residents/{id}', { params: { path: { id } } });
      if (error || !data) throw new ApiError(response.status, 'Couldn’t load this resident');
      return data;
    },
    retry: (count, err) => !isNotFound(err) && count < 1,
  });
}
