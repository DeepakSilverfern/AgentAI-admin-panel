'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AgentTrace, type AgentTraceStep } from '@/components/ui/agent-trace';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Pill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { isNotFound } from '@/lib/api/api-error';
import { toFormValues } from '../form-values';
import { usePolicies, usePolicyDraft, usePublishDraft, type PolicyDraft } from '../hooks/use-policies';
import { PUBLISHED_PARAM } from './policies-list';
import { PolicyForm } from './policy-form';

/** After this long without a draft, say so. The backend marks a draft "Failed" when it gives up, but a retry after a network error can take a while. */
export const SLOW_READING_MS = 180_000;

const sourceOf = (d: PolicyDraft) => d.sourceName ?? d.documentName;

/** The policy agent's steps, from what the backend reports about the draft. */
export function draftTrace(d: PolicyDraft, replaces: string | null): AgentTraceStep[] {
  const name = sourceOf(d);
  if (d.status === 'Ingesting')
    return [
      { stage: 'Understand', text: `Received ${name}` },
      { stage: 'Check', text: 'Reading rules, limits, approvals and required documents' },
    ];
  const n = d.questions.length;
  return [
    { stage: 'Understand', text: `Read ${name}` },
    { stage: 'Check', text: `Found ${d.ruleTemplates.length} rules and ${d.parameters.length} parameters` },
    { stage: 'Decide', text: replaces ? `Matches ${replaces}, so it can replace it as a new version` : 'No published policy covers this area, so it would be a new policy' },
    { stage: 'Execute', text: 'Created a draft. Nothing reaches residents until you publish it.' },
    { stage: 'Follow through', text: n ? `Flagged ${n} point${n > 1 ? 's' : ''} for you to resolve` : 'No unclear points found' },
  ];
}

function Reading({ draft, onClose }: { draft: PolicyDraft; onClose: () => void }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SLOW_READING_MS);
    return () => clearTimeout(t);
  }, []);
  return (
    <Card
      variant="panel"
      highlight="agent"
      className="mb-4"
      title={`Reading ${sourceOf(draft)}`}
      actions={
        <Button size="sm" onClick={onClose}>
          Close
        </Button>
      }
    >
      <AgentTrace live steps={draftTrace(draft, null)} />
      <Card as="div" variant="card" inactive>
        {slow
          ? 'This is taking longer than usual. The policy agent may have stopped. Close this and upload the document again.'
          : 'Extracting rules, limits, approvals and required documents. This can take up to a minute. You can close this; the draft keeps going.'}
      </Card>
    </Card>
  );
}

/** The policy agent gave up on the document (status "Failed"). Nothing was drafted; the admin uploads it again. */
function ReadFailed({ draft, onRetry, onClose }: { draft: PolicyDraft; onRetry: () => void; onClose: () => void }) {
  return (
    <Card variant="panel" className="mb-4" title={`Couldn’t read ${sourceOf(draft)}`}>
      <Card as="div" variant="card" inactive>
        The policy agent couldn’t turn this document into a draft. Nothing was changed and residents see the current policies. Upload it again,
        or paste the text instead of the file.
      </Card>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Button variant="primary" onClick={onRetry}>
          Upload again
        </Button>
        <Button onClick={onClose}>Back to policies</Button>
      </div>
    </Card>
  );
}

/** Step 2 of an upload: a live trace while the agent reads, then the review form (mockup polForm, kind "review"). */
export function DraftReview({ draftId }: { draftId: string }) {
  const router = useRouter();
  const draft = usePolicyDraft(draftId);
  const policies = usePolicies();
  const publish = usePublishDraft(draftId);
  const close = () => router.push('/policies');

  if (draft.isError)
    return (
      <Card variant="panel" className="mb-4" title="Policy draft">
        <EmptyState>{isNotFound(draft.error) ? 'This draft was already published or isn’t at the selected property.' : 'Couldn’t load this draft.'}</EmptyState>
        <Button size="sm" className="mt-2" onClick={() => router.push('/policies/upload')}>
          Upload a document
        </Button>
      </Card>
    );
  if (!draft.data) return <Skeleton className="mb-4 h-touch w-full" label="Loading draft" />;

  const d = draft.data;
  if (d.status === 'Ingesting') return <Reading draft={d} onClose={close} />;
  if (d.status === 'Failed') return <ReadFailed draft={d} onRetry={() => router.push('/policies/upload')} onClose={close} />;
  // Wait for the list so the "Replace …" choice is there on first render (the form keeps its own state).
  if (!policies.data && !policies.isError) return <Skeleton className="mb-4 h-touch w-full" label="Loading draft" />;

  const match = d.suggestedPolicyId ? policies.data?.find((p) => p.id === d.suggestedPolicyId) : undefined;
  const replaceTarget = match ? { id: match.id, label: `${match.title} ${match.version}` } : null;
  return (
    <PolicyForm
      key={d.draftId}
      kind="review"
      // As in the mockup: a draft that matches a published policy keeps that policy's title and document name.
      initial={toFormValues(match ? { ...d, title: match.title, documentName: match.documentName } : d)}
      title={
        <>
          <Pill tone="agent">Policy agent</Pill> Draft from {sourceOf(d)}
        </>
      }
      headerActions={<Pill tone="info">Read by AI</Pill>}
      intro={
        <>
          {d.summary && <div className="text-ink">{d.summary}</div>}
          <AgentTrace live={false} steps={draftTrace(d, replaceTarget?.label ?? null)} source={sourceOf(d)} summary="How the policy agent drafted this" className="mt-1.5" />
          <div>Check and edit everything below. Agents only use it after you publish.</div>
        </>
      }
      replaceTarget={replaceTarget}
      questions={d.questions}
      submitLabel="Publish policy"
      cancelLabel="Discard draft"
      onCancel={close}
      pending={publish.isPending}
      error={publish.error?.message}
      onSubmit={({ content, target }) =>
        publish.mutate({ content, target }, { onSuccess: (p) => router.push(`/policies?${PUBLISHED_PARAM}=${encodeURIComponent(p.id)}`) })
      }
    />
  );
}
