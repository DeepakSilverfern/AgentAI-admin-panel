 'use client';
import { useMutation,useQuery,useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';
export type WorkflowInput=NonNullable<paths['/v1/automation/workflows']['post']['requestBody']>['content']['application/json'];
export type Workflow=paths['/v1/automation/workflows']['get']['responses'][200]['content']['application/json'][number];
export type DeploymentInput=NonNullable<paths['/v1/automation/deployments']['put']['requestBody']>['content']['application/json'];
export function useWorkflows(){return useQuery({queryKey:['automation','workflows'],queryFn:async()=>unwrap(await api.GET('/v1/automation/workflows'),'Couldn’t load workflows')});}
export function useAutomationRuns(){return useQuery({queryKey:['automation','runs'],refetchInterval:5000,queryFn:async()=>unwrap(await api.GET('/v1/automation/runs'),'Couldn’t load runs')});}
export function useRunReview(id:string){return useQuery({queryKey:['automation','review',id],enabled:!!id,queryFn:async()=>unwrap(await api.GET('/v1/automation/runs/{id}/review',{params:{path:{id}}}),'Couldn’t load approval review')});}
export function useDeployments(){return useQuery({queryKey:['automation','deployments'],queryFn:async()=>unwrap(await api.GET('/v1/automation/deployments'),'Couldn’t load deployments')});}
export function useAutomationActions(){const qc=useQueryClient();const changed=()=>{void qc.invalidateQueries({queryKey:['automation']});};return {
 create:useMutation({mutationFn:async(body:WorkflowInput)=>unwrap(await api.POST('/v1/automation/workflows',{body}),'Couldn’t save workflow'),onSuccess:changed}),
 update:useMutation({mutationFn:async({id,body,revision}:{id:string;body:WorkflowInput;revision:number})=>unwrap(await api.PUT('/v1/automation/workflows/{id}',{params:{path:{id}},body:{...body,revision}}),'Couldn’t update workflow'),onSuccess:changed}),
 publish:useMutation({mutationFn:async({id,revision}:{id:string;revision:number})=>unwrap(await api.POST('/v1/automation/workflows/{id}/publish',{params:{path:{id}},body:{revision}}),'Couldn’t publish workflow'),onSuccess:changed}),
 enabled:useMutation({mutationFn:async({id,enabled}:{id:string;enabled:boolean})=>unwrap(await api.PATCH('/v1/automation/workflows/{id}',{params:{path:{id}},body:{enabled}}),'Couldn’t update workflow'),onSuccess:changed}),
 run:useMutation({mutationFn:async({id,payload}:{id:string;payload:Record<string,string|number|boolean|null>})=>unwrap(await api.POST('/v1/automation/workflows/{id}/run',{params:{path:{id}},body:{payload}}),'Couldn’t start workflow'),onSuccess:changed}),
 webhook:useMutation({mutationFn:async(id:string)=>unwrap(await api.POST('/v1/automation/workflows/{id}/webhook-secret',{params:{path:{id}}}),'Couldn’t rotate webhook secret')}),
 decide:useMutation({mutationFn:async({id,decision}:{id:string;decision:'approve'|'reject'})=>unwrap(await api.POST('/v1/automation/runs/{id}/decision',{params:{path:{id}},body:{decision}}),'Couldn’t record decision'),onSuccess:changed}),
 deploy:useMutation({mutationFn:async(body:DeploymentInput)=>unwrap(await api.PUT('/v1/automation/deployments',{body}),'Couldn’t update deployment'),onSuccess:changed}),
};}
