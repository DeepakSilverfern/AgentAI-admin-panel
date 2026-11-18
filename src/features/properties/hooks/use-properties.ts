'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';
import { ApiError } from '@/lib/api/api-error';

export type Building = paths['/v1/properties/buildings']['get']['responses'][200]['content']['application/json'][number];
export type UnitSummary = paths['/v1/properties/units']['get']['responses'][200]['content']['application/json'][number];
export type UnitDetail = paths['/v1/properties/units/{id}']['get']['responses'][200]['content']['application/json'];

/** Buildings of the signed-in property. The property switch clears the cache, so keys need no property id. */
export function useBuildings() {
  return useQuery({
    queryKey: [...queryKeys.properties, 'buildings'],
    queryFn: async () => {
      const { data, error } = await api.GET('/v1/properties/buildings');
      if (error || !data) throw new Error('Couldn’t load buildings');
      return data;
    },
  });
}

export function useUnits(filter: { buildingId?: string; q?: string }) {
  const query = { buildingId: filter.buildingId || undefined, q: filter.q?.trim() || undefined };
  return useQuery({
    queryKey: [...queryKeys.properties, 'units', query],
    queryFn: async () => {
      const { data, error } = await api.GET('/v1/properties/units', { params: { query } });
      if (error || !data) throw new Error('Couldn’t load units');
      return data;
    },
    // Keep the table steady while a new search loads.
    placeholderData: keepPreviousData,
  });
}

export function useUnit(id: string) {
  return useQuery({
    queryKey: [...queryKeys.properties, 'unit', id],
    queryFn: async () => {
      const { data, error, response } = await api.GET('/v1/properties/units/{id}', { params: { path: { id } } });
      if (error || !data) throw new ApiError(response.status, 'Couldn’t load this unit');
      return data;
    },
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 1,
  });
}
