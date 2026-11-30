'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import { FileUpload } from '@/components/ui/file-upload';
import { Skeleton } from '@/components/ui/skeleton';
import { useKnowledgeBases,useKnowledgeBase,useKnowledgeActions,type KnowledgeDocumentInput } from './use-knowledge';
const accessOptions=[{value:'residents',label:'Everyone signed in at this property'},{value:'staff',label:'Staff and property managers'},{value:'managers',label:'Property managers only'}];
export function KnowledgeView({canEdit}:{canEdit:boolean}){
 const bases=useKnowledgeBases();const actions=useKnowledgeActions();const [selected,setSelected]=useState('');const [creating,setCreating]=useState(false);const [name,setName]=useState('');const [description,setDescription]=useState('');
 if(selected)return <KnowledgeDetail id={selected} canEdit={canEdit} back={()=>setSelected('')}/>;
 return <div className="space-y-4"><div className="flex justify-end">{canEdit&&<Button variant="primary" onClick={()=>setCreating(true)}>New knowledge base</Button>}</div>
 {creating&&<Card title="Create knowledge base"><form onSubmit={e=>{e.preventDefault();actions.create.mutate({name,description},{onSuccess:b=>{setCreating(false);setSelected(b.id);}});}}><FormField label="Knowledge base name" required><Input value={name} maxLength={100} onChange={e=>setName(e.target.value)} placeholder="e.g. Resident handbook"/></FormField><FormField label="What does it cover?"><Input value={description} maxLength={500} onChange={e=>setDescription(e.target.value)}/></FormField>{actions.create.error&&<p role="alert">{actions.create.error.message}</p>}<div className="mt-4 flex gap-2"><Button type="submit" variant="primary" disabled={actions.create.isPending}>Create knowledge base</Button><Button onClick={()=>setCreating(false)}>Cancel</Button></div></form></Card>}
 {bases.isPending?<Skeleton className="h-40 w-full" label="Loading knowledge bases"/>:bases.error?<p role="alert">Couldn’t load knowledge bases.<Button onClick={()=>void bases.refetch()}>Try again</Button></p>:bases.data?.length?<div className="space-y-3">{bases.data.map(b=><Card key={b.id} title={b.name} subtitle={b.description} actions={<Button onClick={()=>setSelected(b.id)}>Open knowledge base</Button>}><p className="text-small text-muted">{b.documentCount} documents</p></Card>)}</div>:<Card title="Give your agents trusted knowledge"><p className="text-meta text-muted">Group handbooks, procedures, FAQs, and operating guides into collections. Set who may retrieve each document.</p></Card>}
 <Card title="Community guidance and operational rules" subtitle="Your existing published policy documents and typed business settings are preserved."><p className="mb-3 text-meta text-muted">Move-in notice periods, required documents, and approval limits continue to use reviewed rules.</p><Link href="/policies" className="text-primary underline">Manage existing community guidance</Link></Card>
 </div>;
}
function KnowledgeDetail({id,canEdit,back}:{id:string;canEdit:boolean;back:()=>void}){
 const detail=useKnowledgeBase(id);const actions=useKnowledgeActions();const [adding,setAdding]=useState(false);const [doc,setDoc]=useState<KnowledgeDocumentInput>({title:'',content:'',access:'managers',roles:[]});const [query,setQuery]=useState('');const [fileError,setFileError]=useState('');const [pdf,setPdf]=useState<File|null>(null);
 const error=actions.upload.error??actions.reindex.error??actions.add.error??actions.remove.error??actions.access.error??actions.search.error;
 if(detail.isPending)return <Skeleton className="h-40 w-full" label="Loading knowledge documents"/>;if(detail.error||!detail.data)return <div role="alert">Couldn’t load knowledge.<Button onClick={back}>Back</Button></div>;
 return <div className="space-y-4"><Button onClick={back}>Back to knowledge bases</Button><Card title={detail.data.base.name} subtitle={detail.data.base.description} actions={canEdit&&!detail.data.base.managedByRules?<><Button disabled={actions.reindex.isPending} onClick={()=>actions.reindex.mutate(id)}>Reindex</Button><Button onClick={()=>setAdding(true)}>Add document</Button></>:undefined}>
 {adding&&<form className="mb-5" onSubmit={e=>{e.preventDefault();if(pdf){actions.upload.mutate({id,file:pdf,access:doc.access},{onSuccess:()=>{setAdding(false);setPdf(null);setDoc({title:'',content:'',access:'managers',roles:[]});}});return;}actions.add.mutate({id,body:doc},{onSuccess:()=>{setAdding(false);setDoc({title:'',content:'',access:'managers',roles:[]});}});}}><fieldset disabled={actions.add.isPending||actions.upload.isPending}>
 <FileUpload label="Upload a PDF, text or Markdown document" accept=".pdf,.txt,.md" onFiles={async files=>{const f=files[0];if(!f)return;setFileError('');setPdf(null);if(/\.pdf$/i.test(f.name)){if(f.size>5*1024*1024){setFileError('Choose a PDF under 5 MB.');return;}setPdf(f);setDoc(d=>({...d,title:f.name.replace(/\.pdf$/i,'').slice(0,100)}));return;}if(f.size>100000||! /\.(txt|md)$/i.test(f.name)){setFileError('Choose a text or Markdown file under 100 KB.');return;}try{const content=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());if(content.includes('\0'))throw new Error();setDoc(d=>({...d,title:f.name.replace(/\.(txt|md)$/i,'').slice(0,100),content}));}catch{setFileError('Choose a valid UTF-8 text or Markdown document.');}}}/>
 {fileError&&<p role="alert" className="text-danger">{fileError}</p>}
 <FormField label="Document title" required hint="Use the same title to upload a new version."><Input disabled={!!pdf} value={doc.title} maxLength={100} onChange={e=>setDoc(d=>({...d,title:e.target.value}))}/></FormField>
 <FormField label="Content" required={!pdf} hint={pdf?`${pdf.name} will be parsed and indexed by the worker.`:undefined}><Textarea disabled={!!pdf} value={doc.content} minLength={10} maxLength={100000} rows={6} onChange={e=>setDoc(d=>({...d,content:e.target.value}))}/></FormField>
 <FormField label="Who can retrieve this document?"><Select value={doc.access} options={accessOptions} onChange={e=>setDoc(d=>({...d,access:e.target.value as KnowledgeDocumentInput['access']}))}/></FormField>
 <div className="mt-4 flex gap-2"><Button type="submit" variant="primary">Add and index document</Button><Button onClick={()=>setAdding(false)}>Cancel</Button></div></fieldset></form>}
 {error&&<p role="alert" className="mb-3 text-danger">{error.message}</p>}
 <div className="space-y-3">{detail.data.documents.map(d=><Card key={d.id} title={d.title} subtitle={d.managedByRules?'Published community guidance':`Version ${d.version} · ${d.status==='ready'?'Ready':d.status==='failed'?'Indexing failed':'Indexing…'}`}>
 <FormField label={`Access for ${d.title}`}><Select value={d.access} disabled={!!d.managedByRules||!canEdit||actions.access.isPending} options={accessOptions} onChange={e=>actions.access.mutate({id:d.id,access:e.target.value as KnowledgeDocumentInput['access'],roles:d.roles})}/></FormField>
 {d.managedByRules&&<Link href="/policies" className="mt-3 block text-primary underline">Edit guidance and operational rules</Link>}{canEdit&&!d.managedByRules&&<Button className="mt-3" size="sm" disabled={actions.remove.isPending} onClick={()=>{if(window.confirm(`Delete ${d.title} and its indexed text?`))actions.remove.mutate(d.id);}}>Delete document</Button>}
 </Card>)}</div>{!detail.data.documents.length&&!adding&&<p className="text-small text-muted">Add your first document to this collection.</p>}
 </Card><Card title="Test retrieval" subtitle="Search uses your current property and permissions."><form onSubmit={e=>{e.preventDefault();actions.search.mutate({id,query});}}><FormField label="Ask a question" required><Input value={query} maxLength={1000} onChange={e=>setQuery(e.target.value)}/></FormField><Button className="mt-3" type="submit" disabled={actions.search.isPending}>{actions.search.isPending?'Searching…':'Search knowledge'}</Button></form>
 {actions.search.data&&<div className="mt-4 space-y-3">{actions.search.data.length?actions.search.data.map(e=><Card key={e.id} title={`${e.title} · version ${e.version}`}><p className="whitespace-pre-wrap text-meta">{e.content}</p></Card>):<p className="text-small text-muted">No relevant excerpts found.</p>}</div>}
 </Card></div>;
}
