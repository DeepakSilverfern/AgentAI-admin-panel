import type { Metadata } from 'next';
import { UnitDetailView } from '@/features/properties';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Unit' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireScreen('properties');
  const { id } = await params;
  return <UnitDetailView id={id} />;
}
