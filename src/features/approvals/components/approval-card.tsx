import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { KeyValueList } from '@/components/ui/key-value-list';
import { Pill, type PillTone } from '@/components/ui/pill';
import { agentShortName } from '@/lib/agent-names';
import { timeAgo } from '@/lib/format';
import type { Approval, Decision } from '../hooks/use-approvals';

export interface ApprovalCardProps {
  approval: Approval;
  /** Agent-coloured border, e.g. when opened from the dashboard. */
  highlighted?: boolean;
  /** Disables the buttons while a decision is being saved. */
  busy?: boolean;
  onDecide: (approval: Approval, decision: Decision) => void;
  now?: Date;
}

const TONE: Record<string, PillTone> = { Approved: 'success', Rejected: 'danger', Pending: 'warning' };

/** "APR-2423 · Pet policy exception · A-1204 · Aisha Rahman (Tenant) · just now" */
export function approvalMeta(a: Approval, now?: Date): string {
  return [a.reference, a.type, a.unitCode, a.requesterName, timeAgo(a.createdAt, now)].filter(Boolean).join(' · ');
}

/** "Prepared by the Policy agent · Source: Community Handbook v3.2, §7.1" */
export function preparedBy(a: Approval): string | null {
  const parts = [a.agent ? `Prepared by the ${agentShortName(a.agent)} agent` : null, a.source ? `Source: ${a.source}` : null].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

/** "Aisha Rahman (Tenant)" -> "Aisha Rahman" */
export const requesterFirstLine = (a: Approval) => a.requesterName.replace(/\s*\(.*\)$/, '');

/** "Approved by Property Admin 5 min ago" */
export function decidedText(a: Approval, now?: Date): string {
  return [`${a.status} by ${a.decidedByName ?? 'a property admin'}`, a.decidedAt ? timeAgo(a.decidedAt, now) : null].filter(Boolean).join(' ');
}

/** One approval an agent prepared but can't decide (mockup aApprovals). */
export function ApprovalCard({ approval: a, highlighted, busy, onDecide, now }: ApprovalCardProps) {
  const pending = a.status === 'Pending';
  const source = preparedBy(a);
  return (
    <Card
      as="article"
      id={a.id}
      aria-labelledby={`${a.id}-title`}
      highlight={highlighted ? 'agent' : undefined}
      className="flex scroll-mt-20 flex-col"
      title={<span id={`${a.id}-title`}>{a.title}</span>}
      subtitle={approvalMeta(a, now)}
      actions={<Pill tone={TONE[a.status] ?? 'neutral'}>{a.status}</Pill>}
    >
      <KeyValueList
        items={a.details.map((d) => [d[0] ?? '', d[1] ?? ''] as const)}
        label={`Details for ${a.reference}`}
        className="mt-1 rounded-inner border border-line-2 bg-sunk px-3.5 py-3"
      />
      {source && <p className="mt-3.5 text-small text-muted">{source}</p>}
      {pending ? (
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <Button variant="success" disabled={busy} onClick={() => onDecide(a, 'approve')} aria-label={`Approve ${a.title}`}>
            Approve
          </Button>
          <Button variant="danger" disabled={busy} onClick={() => onDecide(a, 'reject')} aria-label={`Reject ${a.title}`}>
            Reject
          </Button>
        </div>
      ) : (
        <p className="mt-2 text-small">{decidedText(a, now)}</p>
      )}
    </Card>
  );
}
