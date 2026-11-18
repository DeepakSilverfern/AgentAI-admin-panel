import { OccupancyPill } from '@/components/shared/occupancy-pill';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Pill } from '@/components/ui/pill';
import { TextLink } from '@/components/ui/text-link';
import { occupancyKindLabel } from '@/lib/labels';
import type { UnitSummary } from '../hooks/use-properties';

const columns: DataTableColumn<UnitSummary>[] = [
  { key: 'unit', header: 'Unit', cell: (u) => <TextLink href={`/properties/units/${u.id}`} aria-label={`Open unit ${u.code}`}>{u.code}</TextLink>, className: 'whitespace-nowrap' },
  { key: 'building', header: 'Building', cell: (u) => u.buildingName, className: 'whitespace-nowrap' },
  { key: 'floor', header: 'Floor', cell: (u) => u.floor ?? '—' },
  { key: 'occupancy', header: 'Occupancy', cell: (u) => <OccupancyPill status={u.occupancy} /> },
  {
    key: 'occupants',
    header: 'Occupants',
    cell: (u) => (u.occupants.length ? u.occupants.map((o) => `${o.name} (${occupancyKindLabel(o.kind).toLowerCase()})`).join(', ') : '—'),
  },
  { key: 'open', header: 'Open requests', cell: (u) => (u.openRequests ? <Pill tone="info">{u.openRequests}</Pill> : '0') },
];

export function UnitsTable({ units, filtered }: { units: UnitSummary[]; filtered: boolean }) {
  return (
    <DataTable
      caption="Units"
      columns={columns}
      rows={units}
      rowKey={(u) => u.id}
      empty={filtered ? 'No units match.' : 'No units at this property yet.'}
    />
  );
}
