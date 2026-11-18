import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Pill } from '@/components/ui/pill';
import type { paths } from '@/lib/api/schema';
import { formatDate } from '@/lib/format';

export type ResidentRequest = paths['/v1/properties/units/{id}']['get']['responses'][200]['content']['application/json']['requests'][number];

const columns: DataTableColumn<ResidentRequest>[] = [
  { key: 'ref', header: 'Reference', cell: (r) => <b>{r.reference}</b>, className: 'whitespace-nowrap' },
  { key: 'title', header: 'Request', cell: (r) => r.title },
  { key: 'type', header: 'Type', cell: (r) => r.type },
  { key: 'where', header: 'Where', cell: (r) => r.unitCode ?? '—', className: 'whitespace-nowrap' },
  { key: 'status', header: 'Status', cell: (r) => <Pill tone={r.isOpen ? 'info' : 'neutral'}>{r.status}</Pill> },
  { key: 'created', header: 'Raised', cell: (r) => formatDate(r.createdAt), className: 'whitespace-nowrap text-small text-muted' },
];

/** Cases and work orders for a unit or resident. Open/closed comes from the backend (isOpen). */
export function RequestsTable({ requests, caption }: { requests: ResidentRequest[]; caption: string }) {
  return <DataTable caption={caption} columns={columns} rows={requests} rowKey={(r) => `${r.source}-${r.id}`} empty="No requests." />;
}
