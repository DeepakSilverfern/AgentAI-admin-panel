import type { Metadata } from 'next';
import { AuditView } from '@/features/audit';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Audit log' };

export default async function Page() {
  await requireScreen('audit');
  return <AuditView />;
}
