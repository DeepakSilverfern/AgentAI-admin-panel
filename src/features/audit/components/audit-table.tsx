import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { AgentPill } from '@/components/ui/pill';
import { agentShortName } from '@/lib/agent-names';
import { formatDateTime } from '@/lib/format';
import type { AuditEntry } from '../hooks/use-audit-log';

const columns: DataTableColumn<AuditEntry>[] = [
  { key: 'time', header: 'Time', cell: (a) => <time dateTime={a.occurredAt}>{formatDateTime(a.occurredAt)}</time>, className: 'whitespace-nowrap text-small' },
  { key: 'agent', header: 'Agent', cell: (a) => (a.agent ? <AgentPill agent={agentShortName(a.agent)} /> : <span className="text-muted">—</span>) },
  { key: 'user', header: 'User', cell: (a) => a.actorName, className: 'text-small' },
  { key: 'action', header: 'Action', cell: (a) => a.action },
  { key: 'source', header: 'Source', cell: (a) => a.source ?? '—', className: 'text-small text-muted' },
  { key: 'outcome', header: 'Outcome', cell: (a) => a.outcome, className: 'text-small' },
];

/** Audit rows as the backend returns them: who, when, the source used and the outcome (mockup aAudit). */
export function AuditTable({ entries, empty }: { entries: AuditEntry[]; empty: string }) {
  return <DataTable caption="Audit log" columns={columns} rows={entries} rowKey={(a) => a.id} empty={empty} />;
}
