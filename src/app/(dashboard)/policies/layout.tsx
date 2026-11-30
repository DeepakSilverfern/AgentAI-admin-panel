import { Suspense, type ReactNode } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { PoliciesList, PolicyHeaderActions } from '@/features/policies';
import { requireScreen } from '@/lib/api/me';

/** Every policies screen: the header, the upload / edit panel (children) above the published policies. */
export default async function PoliciesLayout({ children }: { children: ReactNode }) {
  const me = await requireScreen('policies');
  return (
    <>
      <PageHeader
        title="Knowledge base · community guidance"
        description="Manage published community guidance and the operational rules linked to your documents."
        actions={<PolicyHeaderActions />}
      />
      {children}
      {/* Keyed by property: a switch remounts it with the new property's policies. */}
      <Suspense>
        <PoliciesList key={me.propertyId} />
      </Suspense>
    </>
  );
}
