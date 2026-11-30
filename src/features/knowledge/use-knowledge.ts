'use client';
import { useMutation,useQuery,useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';
export type KnowledgeDocumentInput=NonNullable<paths['/v1/knowledge-bases/{id}/documents']['post']['requestBody']>['content']['application/json'];
export function useKnowledgeBases(){return useQuery({queryKey:queryKeys.knowledge,queryFn:async()=>unwrap(await api.GET('/v1/knowledge-bases'),'Couldn’t load knowledge bases')});}
export function useKnowledgeBase(id:string){return useQuery({queryKey:[...queryKeys.knowledge,id],enabled:!!id,refetchInterval:5000,queryFn:async()=>unwrap(await api.GET('/v1/knowledge-bases/{id}',{params:{path:{id}}}),'Couldn’t load this knowledge base')});}
export function useKnowledgeActions(){const qc=useQueryClient();const changed=()=>{void qc.invalidateQueries({queryKey:queryKeys.knowledge});void qc.invalidateQueries({queryKey:queryKeys.agentStudio});};return {
 reindex:useMutation({mutationFn:async(id:string)=>unwrap(await api.POST('/v1/knowledge-bases/{id}/reindex',{params:{path:{id}}}),'Couldn’t reindex knowledge'),onSuccess:changed}),
 upload:useMutation({mutationFn:async({id,file,access}:{id:string;file:File;access:KnowledgeDocumentInput['access']})=>unwrap(await api.POST('/v1/knowledge-bases/{id}/upload',{params:{path:{id}},body:{file:file as unknown as string,access},bodySerializer:body=>{const form=new FormData();form.append('file',body!.file as unknown as File);form.append('access',body!.access);return form;}}),'Couldn’t upload document'),onSuccess:changed}),
 create:useMutation({mutationFn:async(body:{name:string;description:string})=>unwrap(await api.POST('/v1/knowledge-bases',{body}),'Couldn’t create knowledge base'),onSuccess:changed}),
 add:useMutation({mutationFn:async({id,body}:{id:string;body:KnowledgeDocumentInput})=>unwrap(await api.POST('/v1/knowledge-bases/{id}/documents',{params:{path:{id}},body}),'Couldn’t add document'),onSuccess:changed}),
 remove:useMutation({mutationFn:async(id:string)=>unwrap(await api.DELETE('/v1/knowledge-documents/{id}',{params:{path:{id}}}),'Couldn’t remove document'),onSuccess:changed}),
 access:useMutation({mutationFn:async({id,access,roles}:{id:string;access:KnowledgeDocumentInput['access'];roles:NonNullable<KnowledgeDocumentInput['roles']>})=>unwrap(await api.PATCH('/v1/knowledge-documents/{id}',{params:{path:{id}},body:{access,roles}}),'Couldn’t update access'),onSuccess:changed}),
 search:useMutation({mutationFn:async({id,query}:{id:string;query:string})=>unwrap(await api.POST('/v1/knowledge-bases/{id}/search',{params:{path:{id}},body:{query}}),'Couldn’t search knowledge')})
};}
