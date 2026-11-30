import { PageHeader } from '@/components/layout/page-header';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';
import { AgentDraftEditor } from '@/features/agents/components/agent-draft-editor';

export default async function AgentDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const [me, { id }] = await Promise.all([requireScreen('agents'), params]);
  return <><PageHeader title="Agent draft" description="Configure this property's assistant and its approved capabilities." /><AgentDraftEditor id={id} canEdit={canConfigureAgents(me.roles)} /></>;
}
