'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useAgentCatalog,useSaveAgentDraft,type AgentDraftInput } from '../hooks/use-agent-studio';
export function NewAgentView(){
 const catalog=useAgentCatalog();const save=useSaveAgentDraft();const router=useRouter();const [name,setName]=useState('');const [purpose,setPurpose]=useState('');const [template,setTemplate]=useState<AgentDraftInput['template']>('blank');
 if(catalog.isPending)return <Skeleton className="h-40 w-full" label="Loading agent templates"/>;
 if(catalog.isError||!catalog.data)return <div role="alert">Couldn’t load templates.<Button onClick={()=>void catalog.refetch()}>Try again</Button></div>;
 const data=catalog.data;
 return <div className="mx-auto max-w-2xl"><Card title="What would you like your agent to do?" subtitle="Give it a name and a purpose. You can review its tools and knowledge next.">
 <form onSubmit={e=>{e.preventDefault();const t=data.templates.find(t=>t.id===template)!;save.mutate({input:{name,purpose,template,audience:t.audience,model:data.defaultModel,instructions:`${t.instructions}\n\nPurpose: ${purpose}`,toolIds:t.toolIds,knowledgeSourceIds:[],operationIds:[]}},{onSuccess:d=>router.push(`/agents/drafts/${d.id}`)});}}>
 <fieldset disabled={save.isPending}>
 <FormField label="Agent name" required><Input autoFocus placeholder="e.g. Maintenance assistant" value={name} onChange={e=>setName(e.target.value)} maxLength={100}/></FormField>
 <FormField label="What should it help with?" required><Textarea placeholder="Help residents report faults and track repairs." value={purpose} onChange={e=>setPurpose(e.target.value)} minLength={10} maxLength={1000} rows={3}/></FormField>
 <details className="mt-4 text-small"><summary className="cursor-pointer text-primary">Start from a template (optional)</summary><FormField label="Template"><Select value={template} onChange={e=>setTemplate(e.target.value as AgentDraftInput['template'])} options={data.templates.map(t=>({value:t.id,label:t.name}))}/></FormField></details>
 {save.error&&<p role="alert" className="mt-3 text-danger">{save.error.message}</p>}
 <div className="mt-5 flex items-center gap-4"><Button type="submit" variant="primary">{save.isPending?'Creating…':'Create agent'}</Button><Link href="/agents" className="text-primary underline">Cancel</Link></div>
 </fieldset></form></Card></div>;
}
