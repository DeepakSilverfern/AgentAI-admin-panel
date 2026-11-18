import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { PropertiesView } from '@/features/properties';
import { requireScreen } from '@/lib/api/me';

export const metadata: Metadata = { title: 'Properties & Units' };

export default async function Page() {
  const me = await requireScreen('properties');
  return (
    <>
      <PageHeader title="Properties & Units" description={`Buildings, units and who lives where at ${me.propertyName ?? 'this property'}.`} />
      {/* Keyed by property: a switch remounts it, dropping filters that belonged to the old property. */}
      <PropertiesView key={me.propertyId} />
    </>
  );
}
