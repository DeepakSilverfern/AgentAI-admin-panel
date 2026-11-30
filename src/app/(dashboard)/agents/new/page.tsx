import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';
import { NewAgentView } from '@/features/agents/components/new-agent-view';

export default async function NewAgentPage() {
  const me = await requireScreen('agents');
  if (!canConfigureAgents(me.roles)) notFound();
  return <><PageHeader title="Create agent" description="Start with a name and a purpose." /><NewAgentView /></>;
}
