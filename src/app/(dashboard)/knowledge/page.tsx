import { PageHeader } from '@/components/layout/page-header';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';
import { KnowledgeView } from '@/features/knowledge/knowledge-view';
export default async function KnowledgePage(){const me=await requireScreen('knowledge');return <><PageHeader title="Knowledge bases" description="Give agents trusted sources and control who can retrieve them."/><KnowledgeView canEdit={canConfigureAgents(me.roles)}/></>;}
