'use client';
import { useEffect,useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useEditBuiltinAgent,type AgentDraftInput } from '../hooks/use-agent-studio';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
export function BuiltinAgentEditor({agentKey}:{agentKey:AgentDraftInput['template']}){
 const router=useRouter();const edit=useEditBuiltinAgent();const started=useRef(false);const {mutate}=edit;
 useEffect(()=>{if(started.current)return;started.current=true;mutate(agentKey,{onSuccess:d=>router.replace(`/agents/drafts/${d.id}`)});},[agentKey,mutate,router]);
 if(edit.error)return <div role="alert">{edit.error.message}<Button onClick={()=>mutate(agentKey,{onSuccess:d=>router.replace(`/agents/drafts/${d.id}`)})}>Try again</Button></div>;
 return <Skeleton className="h-40 w-full" label="Opening agent configuration"/>;
}
