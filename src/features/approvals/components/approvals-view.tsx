'use client';

import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Toast } from '@/components/ui/toast';
import { useApprovals, useDecideApproval, type Approval, type Decision } from '../hooks/use-approvals';
import { ApprovalCard, requesterFirstLine } from './approval-card';

interface Pending {
  approval: Approval;
  decision: Decision;
}

const COPY: Record<Decision, { verb: string; done: string }> = {
  approve: { verb: 'Approve', done: 'Approved' },
  reject: { verb: 'Reject', done: 'Rejected' },
};

/**
 * Approvals (mockup aApprovals): one card per approval with the details the agent gathered and its
 * source. Approve / Reject ask for confirmation; the backend tells the resident and audits it.
 * /approvals#<id> (from the dashboard's "Review") scrolls to and highlights that approval.
 */
export function ApprovalsView() {
  const approvals = useApprovals();
  const decide = useDecideApproval();
  const [confirming, setConfirming] = useState<Pending | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const read = () => setFocusId(decodeURIComponent(window.location.hash.slice(1)) || null);
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const loaded = !!approvals.data;
  useEffect(() => {
    if (loaded && focusId) document.getElementById(focusId)?.scrollIntoView({ block: 'start' });
  }, [loaded, focusId]);

  const confirm = () => {
    if (!confirming) return;
    const { approval, decision } = confirming;
    decide.mutate(
      { id: approval.id, decision },
      {
        onSuccess: () => setToast(`${COPY[decision].done}. ${requesterFirstLine(approval)} has been told.`),
        onError: (err) => setToast(err.message),
        onSettled: () => setConfirming(null),
      },
    );
  };

  let body;
  if (approvals.isError) body = <EmptyState>Couldn’t load approvals.</EmptyState>;
  else if (!approvals.data) body = <Skeleton className="h-40 w-full" label="Loading approvals" />;
  else if (!approvals.data.length) body = <EmptyState>Nothing waiting. Agents will add approvals here when a person needs to decide.</EmptyState>;
  else
    body = approvals.data.map((a) => (
      <ApprovalCard
        key={a.id}
        approval={a}
        highlighted={a.id === focusId}
        busy={decide.isPending && decide.variables?.id === a.id}
        onDecide={(approval, decision) => setConfirming({ approval, decision })}
      />
    ));

  const c = confirming;
  return (
    <>
      {body}
      <ConfirmDialog
        open={!!c}
        title={c ? `${COPY[c.decision].verb} “${c.approval.title}”?` : ''}
        message={
          c
            ? `${c.approval.reference} · ${c.approval.type}. ${requesterFirstLine(c.approval)} will be told in the resident app. You can’t undo this.`
            : ''
        }
        confirmLabel={c ? COPY[c.decision].verb : ''}
        tone={c?.decision === 'reject' ? 'danger' : 'primary'}
        busy={decide.isPending}
        onConfirm={confirm}
        onCancel={() => setConfirming(null)}
      />
      <Toast message={toast} onDismiss={dismissToast} />
    </>
  );
}
