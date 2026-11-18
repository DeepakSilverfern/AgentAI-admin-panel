'use client';

import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { apiError, unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

type ListQuery = NonNullable<paths['/v1/audit']['get']['parameters']['query']>;
export type AuditFilters = Pick<ListQuery, 'agent' | 'user' | 'from' | 'to' | 'entity'>;
export type AuditEntry = paths['/v1/audit']['get']['responses'][200]['content']['application/json']['items'][number];

export const PAGE_SIZE = 50;

/** Drops empty filters so they're left out of the query string and the cache key. */
export function cleanFilters(filters: AuditFilters): AuditFilters {
  return Object.fromEntries(Object.entries(filters).filter(([, v]) => typeof v === 'string' && v.trim())) as AuditFilters;
}

/** GET /v1/audit, one keyset page at a time (newest first); "Load older" fetches the next cursor. */
export function useAuditLog(filters: AuditFilters) {
  const query = cleanFilters(filters);
  return useInfiniteQuery({
    queryKey: [...queryKeys.audit, query],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(await api.GET('/v1/audit', { params: { query: { ...query, limit: PAGE_SIZE, cursor: pageParam } } }), 'Couldn’t load the audit log'),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // Keep showing the current rows while a new filter loads.
    placeholderData: (prev) => prev,
  });
}

export interface AuditExport {
  blob: Blob;
  filename: string;
  rows: number | null;
  truncated: boolean;
}

/** GET /v1/audit/export: the filtered log as CSV. The backend caps it and audits the export. */
export function useAuditExport() {
  return useMutation({
    mutationFn: async (filters: AuditFilters): Promise<AuditExport> => {
      const { data, error, response } = await api.GET('/v1/audit/export', { params: { query: cleanFilters(filters) }, parseAs: 'blob' });
      if (error !== undefined || !data) throw apiError(response.status, error, 'Couldn’t export the audit log');
      const name = /filename="([^"]+)"/.exec(response.headers.get('content-disposition') ?? '')?.[1] ?? 'audit-log.csv';
      const rows = response.headers.get('x-row-count');
      return { blob: data as Blob, filename: name, rows: rows === null ? null : Number(rows), truncated: response.headers.get('x-truncated') === 'true' };
    },
  });
}
