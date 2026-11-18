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
        title="Community policies"
        description="Agents answer only from published versions and cite them. Drafts never reach residents."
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
