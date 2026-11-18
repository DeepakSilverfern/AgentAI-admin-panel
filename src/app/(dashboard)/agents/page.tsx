import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'AI Agent Centre' };

export default async function Page() {
  await requireScreen('agents');
  return (
    <>
      <PageHeader title="AI Agent Centre" description="What each agent did, why, and on what source. Pause an agent to send its requests to people instead." />
      <EmptyState>This screen isn’t built yet.</EmptyState>
    </>
  );
}
