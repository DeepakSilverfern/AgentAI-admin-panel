import type { Metadata } from 'next';
import { ResidentProfileView } from '@/features/residents';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Resident' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireScreen('residents');
  const { id } = await params;
  return <ResidentProfileView id={id} />;
}
