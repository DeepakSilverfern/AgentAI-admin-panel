'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';

type StudioPaths = paths;
export type AgentDraft = StudioPaths['/v1/agent-studio/drafts/{id}']['get']['responses'][200]['content']['application/json'];
export type AgentDraftInput = NonNullable<StudioPaths['/v1/agent-studio/drafts']['post']['requestBody']>['content']['application/json'];
export type AgentCatalog = StudioPaths['/v1/agent-studio/catalog']['get']['responses'][200]['content']['application/json'];
export type AgentSuggestions = StudioPaths['/v1/agent-studio/suggestions']['post']['responses'][200]['content']['application/json'];
export function useAgentCatalog() {
  return useQuery({ queryKey: [...queryKeys.agentStudio, 'catalog'], queryFn: async () => unwrap(await api.GET('/v1/agent-studio/catalog'), 'Couldn’t load the capability catalog') });
}
export function useAgentDrafts() {
  return useQuery({ queryKey: [...queryKeys.agentStudio, 'drafts'], queryFn: async () => unwrap(await api.GET('/v1/agent-studio/drafts'), 'Couldn’t load agent drafts') });
}
export function useAgentDraft(id?: string) {
  return useQuery({ queryKey: [...queryKeys.agentStudio, 'draft', id], enabled: !!id, queryFn: async () => unwrap(await api.GET('/v1/agent-studio/drafts/{id}', { params: { path: { id: id! } } }), 'Couldn’t load the agent draft') });
}
export function useSaveAgentDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ input, id, revision }: { input: AgentDraftInput; id?: string; revision?: number }) => {
      if (id) {
        if (revision === undefined) throw new Error('Reload the draft before saving');
        return unwrap(await api.PUT('/v1/agent-studio/drafts/{id}', { params: { path: { id } }, body: { ...input, revision } }), 'Couldn’t save the agent draft');
      }
      return unwrap(await api.POST('/v1/agent-studio/drafts', { body: input }), 'Couldn’t create the agent draft');
    },
    onSuccess: (draft) => {
      qc.setQueryData([...queryKeys.agentStudio, 'draft', draft.id], draft);
      void qc.invalidateQueries({ queryKey: [...queryKeys.agentStudio, 'drafts'] });
    },
  });
}
export function useAgentSuggestions() {
  return useMutation({ mutationFn: async (body: { purpose: string; audience: AgentDraftInput['audience'] }) => unwrap(await api.POST('/v1/agent-studio/suggestions', { body }), 'Couldn’t suggest capabilities') });
}

export function useEditBuiltinAgent(){return useMutation({mutationFn:async(key:AgentDraftInput['template'])=>unwrap(await api.POST('/v1/agent-studio/builtins/{key}/edit',{params:{path:{key}}}),'Couldn’t open this agent')});}
export function usePublishAgent(){const qc=useQueryClient();return useMutation({mutationFn:async({id,revision}:{id:string;revision:number})=>unwrap(await api.POST('/v1/agent-studio/drafts/{id}/publish',{params:{path:{id}},body:{revision}}),'Couldn’t publish the agent'),onSuccess:()=>{void qc.invalidateQueries({queryKey:queryKeys.agentStudio});}});}
export function useAgentVersions(id?:string){return useQuery({queryKey:[...queryKeys.agentStudio,'versions',id],enabled:!!id,queryFn:async()=>unwrap(await api.GET('/v1/agent-studio/drafts/{id}/versions',{params:{path:{id:id!}}}),'Couldn’t load versions')});}
