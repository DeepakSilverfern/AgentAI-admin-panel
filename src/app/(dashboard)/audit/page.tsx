import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Audit log' };

export default async function Page() {
  await requireScreen('audit');
  return (
    <>
      <PageHeader title="Audit log" description="Every agent and staff action, with who, when, the source used, and the outcome." />
      <EmptyState>This screen isn’t built yet.</EmptyState>
    </>
  );
}
