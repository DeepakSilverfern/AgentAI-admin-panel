'use client';
import { useMutation,useQuery,useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
import { queryKeys } from '@/lib/query-client';
export type NewConnection=NonNullable<paths['/v1/connections']['post']['requestBody']>['content']['application/json'];
export type NewOperation=NonNullable<paths['/v1/connections/{id}/operations']['post']['requestBody']>['content']['application/json'];
export function useConnections(){return useQuery({queryKey:queryKeys.connections,queryFn:async()=>unwrap(await api.GET('/v1/connections'),'Couldn’t load connections')});}
export function useConnection(id:string){return useQuery({queryKey:[...queryKeys.connections,id],enabled:!!id,queryFn:async()=>unwrap(await api.GET('/v1/connections/{id}',{params:{path:{id}}}),'Couldn’t load this connection')});}
export function useConnectionActions(){const qc=useQueryClient();const changed=()=>{void qc.invalidateQueries({queryKey:queryKeys.connections});void qc.invalidateQueries({queryKey:queryKeys.agentStudio});};return {
 update:useMutation({mutationFn:async({id,body}:{id:string;body:NewConnection})=>unwrap(await api.PUT('/v1/connections/{id}',{params:{path:{id}},body}),'Couldn’t update the connection'),onSuccess:changed}),
 create:useMutation({mutationFn:async(body:NewConnection)=>unwrap(await api.POST('/v1/connections',{body}),'Couldn’t save the connection'),onSuccess:changed}),
 test:useMutation({mutationFn:async(id:string)=>unwrap(await api.POST('/v1/connections/{id}/test',{params:{path:{id}}}),'Couldn’t test the connection')}),
 enabled:useMutation({mutationFn:async({id,enabled}:{id:string;enabled:boolean})=>unwrap(await api.PATCH('/v1/connections/{id}',{params:{path:{id}},body:{enabled}}),'Couldn’t update the connection'),onSuccess:changed}),
 editOperation:useMutation({mutationFn:async({id,operationId,body}:{id:string;operationId:string;body:NewOperation})=>unwrap(await api.PUT('/v1/connections/{id}/operations/{operationId}',{params:{path:{id,operationId}},body}),'Couldn’t update operation'),onSuccess:changed}),
 operation:useMutation({mutationFn:async({id,body}:{id:string;body:NewOperation})=>unwrap(await api.POST('/v1/connections/{id}/operations',{params:{path:{id}},body}),'Couldn’t add the operation'),onSuccess:changed}),
 enableOperation:useMutation({mutationFn:async({id,operationId,enabled}:{id:string;operationId:string;enabled:boolean})=>unwrap(await api.PATCH('/v1/connections/{id}/operations/{operationId}',{params:{path:{id,operationId}},body:{enabled}}),'Couldn’t enable the operation'),onSuccess:changed}),
};}

export type OAuthConfig=NonNullable<paths['/v1/connections/{id}/oauth']['put']['requestBody']>['content']['application/json'];
export function useOAuth(id:string){return useQuery({queryKey:[...queryKeys.connections,id,'oauth'],enabled:!!id,queryFn:async()=>unwrap(await api.GET('/v1/connections/{id}/oauth',{params:{path:{id}}}),'Couldn’t load account status')});}
export function useConnectionExtras(){const qc=useQueryClient();const changed=()=>{void qc.invalidateQueries({queryKey:queryKeys.connections});};return {
 preview:useMutation({mutationFn:async({id,document}:{id:string;document:string})=>unwrap(await api.POST('/v1/connections/{id}/import/preview',{params:{path:{id}},body:{document}}),'Couldn’t read API file')}),
 import:useMutation({mutationFn:async({id,operations}:{id:string;operations:NewOperation[]})=>unwrap(await api.POST('/v1/connections/{id}/import',{params:{path:{id}},body:{operations}}),'Couldn’t import operations'),onSuccess:changed}),
 configure:useMutation({mutationFn:async({id,body}:{id:string;body:OAuthConfig})=>unwrap(await api.PUT('/v1/connections/{id}/oauth',{params:{path:{id}},body}),'Couldn’t configure OAuth'),onSuccess:changed}),
 start:useMutation({mutationFn:async(id:string)=>unwrap(await api.POST('/v1/connections/{id}/oauth/start',{params:{path:{id}}}),'Couldn’t start account sign-in')}),
 complete:useMutation({mutationFn:async({id,state,code}:{id:string;state:string;code:string})=>unwrap(await api.POST('/v1/connections/{id}/oauth/complete',{params:{path:{id}},body:{state,code}}),'Couldn’t finish account sign-in'),onSuccess:changed}),
 disconnect:useMutation({mutationFn:async(id:string)=>unwrap(await api.DELETE('/v1/connections/{id}/oauth',{params:{path:{id}}}),'Couldn’t disconnect account'),onSuccess:changed}),
};}
