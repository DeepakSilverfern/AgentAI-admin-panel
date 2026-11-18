import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { ResidentsView } from '@/features/residents';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Residents' };

export default async function Page() {
  const me = await requireScreen('residents');
  return (
    <>
      <PageHeader title="Residents" description={`Residents, occupants and their documents at ${me.propertyName ?? 'this property'}.`} />
      {/* Keyed by property: a switch remounts it, dropping a search typed for the old property. */}
      <ResidentsView key={me.propertyId} />
    </>
  );
}
