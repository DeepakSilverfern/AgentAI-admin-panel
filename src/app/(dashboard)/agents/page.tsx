import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { AgentDraftsPanel } from '@/features/agents/components/agent-drafts-panel';
import { AgentsView } from '@/features/agents';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';

export const metadata: Metadata = { title: 'AI Agent Centre' };

export default async function Page() {
  const me = await requireScreen('agents');
  return (
    <>
      <PageHeader title="AI Agent Centre" description="Create and configure agents, then follow their activity across your property." />
      <div className="mb-4"><AgentDraftsPanel canEdit={canConfigureAgents(me.roles)} /></div>
      <AgentsView canPause={canConfigureAgents(me.roles)} />
    </>
  );
}
