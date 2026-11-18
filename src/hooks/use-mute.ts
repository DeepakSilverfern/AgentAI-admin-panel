'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-client';

type Preferences = { muted: boolean };

/**
 * Voice replies mute, stored per user at the backend (applies in every app the user signs in to).
 * preferences:updated socket events invalidate the query, so other tabs and apps stay in step.
 */
export function useMute() {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.preferences,
    queryFn: async () => {
      const { data, error } = await api.GET('/v1/me/preferences');
      if (error || !data) throw new Error('Couldn’t load preferences');
      return data;
    },
  });

  const mutation = useMutation({
    mutationFn: async (muted: boolean) => {
      const { data, error } = await api.PATCH('/v1/me/preferences', { body: { muted } });
      if (error || !data) throw new Error('Couldn’t save preferences');
      return data;
    },
    onMutate: async (muted) => {
      await qc.cancelQueries({ queryKey: queryKeys.preferences });
      const previous = qc.getQueryData<Preferences>(queryKeys.preferences);
      qc.setQueryData<Preferences>(queryKeys.preferences, { muted });
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.preferences, ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.preferences }),
  });

  const muted = query.data?.muted ?? false;
  return {
    muted,
    ready: query.isSuccess,
    setMuted: mutation.mutate,
    toggle: () => mutation.mutate(!muted),
    saving: mutation.isPending,
  };
}
