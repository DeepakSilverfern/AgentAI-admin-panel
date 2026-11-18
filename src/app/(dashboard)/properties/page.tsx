import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Properties & Units' };

export default async function Page() {
  await requireScreen('properties');
  return (
    <>
      <PageHeader title="Properties & Units" description="Buildings, units and who lives where." />
      <EmptyState>This screen isn’t built yet.</EmptyState>
    </>
  );
}
