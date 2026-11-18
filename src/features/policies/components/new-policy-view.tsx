'use client';

import { useRouter } from 'next/navigation';
import { EMPTY_POLICY } from '../form-values';
import { useCreatePolicy } from '../hooks/use-policies';
import { PUBLISHED_PARAM } from './policies-list';
import { PolicyForm } from './policy-form';

/** Add a policy by hand (mockup "Add policy manually"). */
export function NewPolicyView() {
  const router = useRouter();
  const create = useCreatePolicy();
  return (
    <PolicyForm
      kind="new"
      initial={EMPTY_POLICY}
      title="New policy"
      intro="Agents start using it as soon as you publish."
      submitLabel="Publish policy"
      cancelLabel="Cancel"
      onCancel={() => router.push('/policies')}
      pending={create.isPending}
      error={create.error?.message}
      onSubmit={({ content }) => create.mutate(content, { onSuccess: (p) => router.push(`/policies?${PUBLISHED_PARAM}=${encodeURIComponent(p.id)}`) })}
    />
  );
}
