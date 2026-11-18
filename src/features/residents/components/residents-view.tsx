'use client';

import { useDeferredValue, useState } from 'react';
import { OccupancyPill } from '@/components/shared/occupancy-pill';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Pill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { TextLink } from '@/components/ui/text-link';
import { occupancyKindLabel, residentRoleLabel } from '@/lib/labels';
import { useResidents, type ResidentSummary } from '../hooks/use-residents';

const columns: DataTableColumn<ResidentSummary>[] = [
  { key: 'name', header: 'Name', cell: (r) => <TextLink href={`/residents/${r.id}`}>{r.name}</TextLink>, className: 'whitespace-nowrap' },
  { key: 'email', header: 'Email', cell: (r) => r.email },
  {
    key: 'units',
    header: 'Unit',
    cell: (r) => (r.occupancies.length ? r.occupancies.map((o) => `${o.unitCode} (${occupancyKindLabel(o.kind).toLowerCase()})`).join(', ') : 'No unit'),
  },
  {
    key: 'occupancy',
    header: 'Occupancy',
    // One pill per distinct status, e.g. an owner whose tenancy elsewhere is upcoming.
    cell: (r) => (r.occupancies.length ? [...new Set(r.occupancies.map((o) => o.status))].map((s) => <OccupancyPill key={s} status={s} />) : '—'),
  },
  { key: 'roles', header: 'Access', cell: (r) => (r.roles.length ? r.roles.map(residentRoleLabel).join(', ') : 'No app access') },
  { key: 'open', header: 'Open requests', cell: (r) => (r.openRequests ? <Pill tone="info">{r.openRequests}</Pill> : '0') },
];

export function ResidentsView() {
  const [search, setSearch] = useState('');
  const q = useDeferredValue(search);
  const residents = useResidents(q);

  return (
    <>
      <FormField label="Search residents" hint="Name, email or unit" className="mb-3 max-w-panel">
        <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. Aisha or B-1101" />
      </FormField>
      {residents.isError ? (
        <EmptyState>Couldn’t load residents.</EmptyState>
      ) : !residents.data ? (
        <Skeleton className="h-touch w-full" label="Loading residents" />
      ) : (
        <DataTable
          caption="Residents"
          columns={columns}
          rows={residents.data}
          rowKey={(r) => r.id}
          empty={q.trim() ? 'No residents match.' : 'No residents at this property yet.'}
        />
      )}
    </>
  );
}
