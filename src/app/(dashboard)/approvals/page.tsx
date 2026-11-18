import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { ApprovalsView } from '@/features/approvals';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Approvals' };

export default async function Page() {
  await requireScreen('approvals');
  return (
    <>
      <PageHeader title="Approvals" description="Agents can’t approve identity checks, policy exceptions or recurring access. These wait for you." />
      <ApprovalsView />
    </>
  );
}
