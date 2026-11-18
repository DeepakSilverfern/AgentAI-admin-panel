import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Residents' };

export default async function Page() {
  await requireScreen('residents');
  return (
    <>
      <PageHeader title="Residents" description="Residents, occupants and their documents." />
      <EmptyState>This screen isn’t built yet.</EmptyState>
    </>
  );
}
