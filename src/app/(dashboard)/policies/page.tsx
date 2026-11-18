import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Community policies' };

export default async function Page() {
  await requireScreen('policies');
  return (
    <>
      <PageHeader title="Community policies" description="Agents answer only from published versions and cite them. Drafts never reach residents." />
      <EmptyState>This screen isn’t built yet.</EmptyState>
    </>
  );
}
