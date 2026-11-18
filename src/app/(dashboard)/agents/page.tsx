import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { AgentsView } from '@/features/agents';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';

export const metadata: Metadata = { title: 'AI Agent Centre' };

export default async function Page() {
  const me = await requireScreen('agents');
  return (
    <>
      <PageHeader title="AI Agent Centre" description="What each agent did, why, and on what source. Pause an agent to send its requests to people instead." />
      <AgentsView canPause={canConfigureAgents(me.roles)} />
    </>
  );
}
