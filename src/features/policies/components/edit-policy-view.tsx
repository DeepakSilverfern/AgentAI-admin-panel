'use client';

import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { toFormValues } from '../form-values';
import { usePolicies, usePublishPolicyVersion } from '../hooks/use-policies';
import { PUBLISHED_PARAM } from './policies-list';
import { PolicyForm } from './policy-form';

/** Edit a published policy; publishing creates its next version (the backend numbers it). */
export function EditPolicyView({ id }: { id: string }) {
  const router = useRouter();
  const policies = usePolicies();
  const publish = usePublishPolicyVersion(id);

  if (policies.isError) return <EmptyState>Couldn’t load policies.</EmptyState>;
  if (!policies.data) return <Skeleton className="mb-4 h-touch w-full" label="Loading policy" />;
  const policy = policies.data.find((p) => p.id === id);
  if (!policy)
    return (
      <Card variant="panel" className="mb-4" title="Edit policy">
        <EmptyState>This policy isn’t published at the selected property.</EmptyState>
      </Card>
    );

  return (
    <PolicyForm
      key={policy.versionId}
      kind="edit"
      initial={toFormValues(policy)}
      title={`Edit ${policy.title} ${policy.version}`}
      intro="Publishing creates the next version. The current one stays in the history."
      submitLabel="Publish new version"
      cancelLabel="Cancel"
      onCancel={() => router.push('/policies')}
      pending={publish.isPending}
      error={publish.error?.message}
      onSubmit={({ content, changeNote }) =>
        publish.mutate({ ...content, changeNote }, { onSuccess: (p) => router.push(`/policies?${PUBLISHED_PARAM}=${encodeURIComponent(p.id)}`) })
      }
    />
  );
}
