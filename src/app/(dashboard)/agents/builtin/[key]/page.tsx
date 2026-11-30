import { notFound } from 'next/navigation';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';
import { BuiltinAgentEditor } from '@/features/agents/components/builtin-agent-editor';
import type { AgentDraftInput } from '@/features/agents/hooks/use-agent-studio';
export default async function BuiltinPage({params}:{params:Promise<{key:string}>}){const [me,{key}]=await Promise.all([requireScreen('agents'),params]);if(!canConfigureAgents(me.roles)||!['onboarding','maintenance','visitor','support','policy','workorder'].includes(key))notFound();return <BuiltinAgentEditor agentKey={key as AgentDraftInput['template']}/>;}
