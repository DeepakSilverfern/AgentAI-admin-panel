import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Pill } from '@/components/ui/pill';
import { cn } from '@/lib/cn';
import type { WorkOrder } from '../hooks/use-maintenance';

/** SLA column: "Met" once done, otherwise the backend's SLA text. */
export function slaLabel(w: WorkOrder): string {
  if (w.slaState === 'met') return 'Met';
  return w.slaText ?? '—';
}

const columns: DataTableColumn<WorkOrder>[] = [
  { key: 'ref', header: 'Work order', cell: (w) => <b className="font-semibold">{w.reference}</b>, className: 'whitespace-nowrap' },
  { key: 'issue', header: 'Issue', cell: (w) => w.title },
  { key: 'where', header: 'Where', cell: (w) => w.unitCode ?? w.location ?? '—' },
  { key: 'tech', header: 'Technician', cell: (w) => w.technicianName ?? 'Unassigned' },
  { key: 'priority', header: 'Priority', cell: (w) => <Pill tone={w.priority === 'P1' ? 'danger' : 'neutral'}>{w.priority}</Pill> },
  { key: 'status', header: 'Status', cell: (w) => w.status },
  {
    key: 'sla',
    header: 'SLA',
    cell: (w) => <span className={cn(w.slaState === 'overdue' && 'text-danger')}>{slaLabel(w)}</span>,
    className: 'whitespace-nowrap text-small',
  },
];

/** Every visible work order, newest first (mockup aMaint table). */
export function WorkOrdersTable({ workOrders }: { workOrders: WorkOrder[] }) {
  return <DataTable caption="Work orders" columns={columns} rows={workOrders} rowKey={(w) => w.id} empty="No work orders yet." />;
}
