'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { isNotFound, unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

export type Policy = paths['/v1/policies']['get']['responses'][200]['content']['application/json'][number];
export type PolicyDraft = paths['/v1/policies/drafts/{id}']['get']['responses'][200]['content']['application/json'];
/** What a person edits: the body of POST /v1/policies, minus the optional slug. */
export type PolicyContent = Omit<NonNullable<paths['/v1/policies']['post']['requestBody']>['content']['application/json'], 'key'>;
export type PolicyArea = Policy['area'];
export type PolicyParameter = Policy['parameters'][number];

/** Every key starts with queryKeys.policies, so `policy:published` and `policy.draft_ready` refresh them all. */
const keys = {
  list: [...queryKeys.policies, 'list'] as const,
  versions: (id: string) => [...queryKeys.policies, 'versions', id] as const,
  draft: (id: string) => [...queryKeys.policies, 'draft', id] as const,
};

/** Published policies of the signed-in property, with rules already resolved by the backend. */
export function usePolicies() {
  return useQuery({
    queryKey: keys.list,
    queryFn: async () => {
      return unwrap(await api.GET('/v1/policies'), 'Couldn’t load policies');
    },
  });
}

/** Published and superseded versions, newest first as the backend orders them. */
export function usePolicyVersions(id: string, enabled: boolean) {
  return useQuery({
    queryKey: keys.versions(id),
    enabled,
    queryFn: async () => {
      return unwrap(await api.GET('/v1/policies/{id}/versions', { params: { path: { id } } }), 'Couldn’t load the version history');
    },
  });
}

/** How often to check a draft the policy agent is still reading (the socket's draft_ready usually arrives first). */
export const DRAFT_POLL_MS = 3_000;

export function usePolicyDraft(id: string) {
  return useQuery({
    queryKey: keys.draft(id),
    queryFn: async () => {
      return unwrap(await api.GET('/v1/policies/drafts/{id}', { params: { path: { id } } }), 'Couldn’t load this draft');
    },
    refetchInterval: (q) => (q.state.data?.status === 'Ingesting' ? DRAFT_POLL_MS : false),
    retry: (count, err) => !isNotFound(err) && count < 1,
  });
}

function useInvalidatePolicies() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.policies });
}

export function useCreatePolicy() {
  const invalidate = useInvalidatePolicies();
  return useMutation({
    mutationFn: async (content: PolicyContent) => {
      return unwrap(await api.POST('/v1/policies', { body: content }), 'Couldn’t publish the policy');
    },
    onSuccess: invalidate,
  });
}

export function usePublishPolicyVersion(id: string) {
  const invalidate = useInvalidatePolicies();
  return useMutation({
    mutationFn: async (content: PolicyContent & { changeNote: string }) => {
      return unwrap(await api.POST('/v1/policies/{id}/versions', { params: { path: { id } }, body: content }), 'Couldn’t publish the new version');
    },
    onSuccess: invalidate,
  });
}

export type PolicyUpload = { file: File } | { text: string; name: string };

/** Sends a file (multipart) or pasted text; the backend's policy agent drafts it in the background. */
export function useUploadPolicy() {
  return useMutation({
    mutationFn: async (upload: PolicyUpload) => {
      const result =
        'file' in upload
          ? await api.POST('/v1/policies/uploads', {
              body: { file: '' },
              bodySerializer: () => {
                const form = new FormData();
                form.append('file', upload.file);
                return form;
              },
            })
          : await api.POST('/v1/policies/uploads', { body: { text: upload.text, name: upload.name } });
      return unwrap(result, 'Couldn’t upload the document');
    },
  });
}

/**
 * Publishes a reviewed draft: saves the person's corrections first (the backend publishes what it holds),
 * then publishes it as a new policy or as the next version of `target`.
 */
export function usePublishDraft(draftId: string) {
  const invalidate = useInvalidatePolicies();
  return useMutation({
    mutationFn: async ({ content, target }: { content: PolicyContent; target: 'new' | `replace:${string}` }) => {
      unwrap(await api.PATCH('/v1/policies/drafts/{id}', { params: { path: { id: draftId } }, body: content }), 'Couldn’t save your changes to the draft');
      return unwrap(
        await api.POST('/v1/policies/drafts/{id}/publish', { params: { path: { id: draftId } }, body: { target, resolvedQuestions: true } }),
        'Couldn’t publish the draft',
      );
    },
    onSuccess: invalidate,
  });
}
