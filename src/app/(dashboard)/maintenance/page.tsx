import type { Metadata } from 'next';
import { MaintenanceView } from '@/features/maintenance';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Maintenance' };

export default async function Page() {
  await requireScreen('maintenance');
  return <MaintenanceView />;
}
