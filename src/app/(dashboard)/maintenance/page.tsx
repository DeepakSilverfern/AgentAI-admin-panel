import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Maintenance' };

export default async function Page() {
  await requireScreen('maintenance');
  return (
    <>
      <PageHeader title="Maintenance" description="Work orders, technicians and SLAs." />
      <EmptyState>This screen isn’t built yet.</EmptyState>
    </>
  );
}
