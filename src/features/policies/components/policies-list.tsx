'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Accordion } from '@/components/ui/accordion';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Toast } from '@/components/ui/toast';
import { usePolicies } from '../hooks/use-policies';
import { PolicyCard } from './policy-card';

/** Query parameter set after a publish: that policy's history opens and a toast confirms the new version. */
export const PUBLISHED_PARAM = 'published';

/** Every published policy as an accordion in one card; the first starts open. */
export function PoliciesList() {
  const policies = usePolicies();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const published = params.get(PUBLISHED_PARAM);
  const [toast, setToast] = useState<string | null>(null);

  const match = published ? policies.data?.find((p) => p.id === published) : undefined;
  useEffect(() => {
    if (match) setToast(`${match.title} ${match.version} published`);
  }, [match]);
  // Drop the parameter once shown, so a reload doesn't repeat the toast.
  const dismiss = useCallback(() => {
    setToast(null);
    if (published) router.replace(pathname, { scroll: false });
  }, [published, pathname, router]);

  if (policies.isError) return <EmptyState>Couldn’t load policies.</EmptyState>;
  if (!policies.data) return <Skeleton className="h-touch w-full" label="Loading policies" />;
  return (
    <>
      {policies.data.length ? (
        <Accordion>
          {policies.data.map((p, i) => (
            <PolicyCard key={p.id} policy={p} historyOpen={p.id === published} defaultOpen={i === 0} />
          ))}
        </Accordion>
      ) : (
        <EmptyState>No published policies yet. Upload a policy document or add one manually.</EmptyState>
      )}
      <Toast message={toast} onDismiss={dismiss} />
    </>
  );
}
