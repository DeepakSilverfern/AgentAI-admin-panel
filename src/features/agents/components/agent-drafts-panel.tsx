'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAgentDrafts } from '../hooks/use-agent-studio';

export function AgentDraftsPanel({ canEdit }: { canEdit: boolean }) {
  const drafts = useAgentDrafts();
  const custom=drafts.data?.filter(d=>!d.builtinKey)??[];
  return (
    <Card title="Custom agents" subtitle="Create, edit, and publish agents for this property."
      actions={canEdit ? <Link className="text-primary underline" href="/agents/new">Create agent</Link> : undefined}>
      {drafts.isPending ? <Skeleton className="h-20 w-full" label="Loading agent drafts" /> : drafts.isError ? (
        <EmptyState>Couldn’t load agent drafts. <Button size="sm" onClick={() => void drafts.refetch()}>Try again</Button></EmptyState>
      ) : custom.length === 0 ? <EmptyState>No saved drafts yet.</EmptyState> : (
        <ul aria-label="Agent drafts" className="divide-y divide-line">
          {custom.map((draft) => <li key={draft.id} className="py-3">
            <Link href={`/agents/drafts/${draft.id}`} className="font-semibold text-primary underline">{draft.name}</Link>
            <p className="text-small text-muted">{draft.publishedRevision?'Published':'Draft'} · {draft.audience === 'resident' ? 'Resident app' : 'Staff app'} · {draft.toolIds.length} tools · {draft.knowledgeSourceIds.length} sources · Revision {draft.revision}</p>
            <p className="text-meta text-ink">{draft.purpose}</p>
          </li>)}
        </ul>
      )}
    </Card>
  );
}
