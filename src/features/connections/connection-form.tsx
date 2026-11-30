'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import type { NewConnection } from './use-connections';
export function ConnectionForm({initial,pending,error,editing,onSave,onCancel}:{initial:NewConnection;pending:boolean;error?:string;editing?:boolean;onSave:(input:NewConnection)=>void;onCancel:()=>void}){
 const [input,setInput]=useState(initial);const [secret,setSecret]=useState('');
 return <form onSubmit={e=>{e.preventDefault();onSave({...input,...(input.auth!=='none'&&secret?{secret}:{})});}}><fieldset disabled={pending}>
 <FormField label="Connection name" required><Input value={input.name} maxLength={100} placeholder="e.g. Property management system" onChange={e=>setInput(p=>({...p,name:e.target.value}))}/></FormField>
 <FormField label="API base URL" required><Input type="url" value={input.baseUrl} placeholder="https://api.example.com" onChange={e=>setInput(p=>({...p,baseUrl:e.target.value}))}/></FormField>
 <FormField label="Authentication"><Select value={input.auth} options={[{value:'none',label:'No authentication'},{value:'bearer',label:'Bearer token'},{value:'api_key',label:'API key'}]} onChange={e=>setInput(p=>({...p,auth:e.target.value as NewConnection['auth']}))}/></FormField>
 {input.auth!=='none'&&<FormField label={input.auth==='bearer'?'Access token':'API key'} required={!editing||input.auth!==initial.auth} hint={editing?'Leave blank to keep the saved credential.':undefined}><Input type="password" value={secret} autoComplete="new-password" maxLength={4096} onChange={e=>setSecret(e.target.value)}/></FormField>}
 {input.auth==='api_key'&&<FormField label="API key header"><Input value={input.headerName} onChange={e=>setInput(p=>({...p,headerName:e.target.value}))}/></FormField>}
 <details className="mt-4"><summary className="cursor-pointer text-small text-primary">Advanced settings</summary><FormField label="Connection test path"><Input value={input.testPath} onChange={e=>setInput(p=>({...p,testPath:e.target.value}))}/></FormField><Checkbox className="mt-3" label="Allow local and private network destinations" description="Enable only for a service your organization has authorized on a private network." checked={input.allowPrivateNetwork} onChange={e=>setInput(p=>({...p,allowPrivateNetwork:e.target.checked}))}/></details>
 {error&&<p role="alert" className="mt-3 text-danger">{error}</p>}
 <div className="mt-4 flex gap-2"><Button type="submit" variant="primary">{pending?'Saving…':editing?'Save connection':'Create connection'}</Button><Button onClick={onCancel}>Cancel</Button></div>
 </fieldset></form>;
}
