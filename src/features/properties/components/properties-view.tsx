'use client';

import { useDeferredValue, useState } from 'react';
import { Chip, ChipGroup } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Kpi, KpiGrid } from '@/components/ui/kpi';
import { Skeleton } from '@/components/ui/skeleton';
import { useBuildings, useUnits } from '../hooks/use-properties';
import { UnitsTable } from './units-table';

/** Buildings with occupancy counts, then every unit; filter by building chip or search. */
export function PropertiesView() {
  const [buildingId, setBuildingId] = useState('');
  const [search, setSearch] = useState('');
  const q = useDeferredValue(search);
  const buildings = useBuildings();
  const units = useUnits({ buildingId, q });

  return (
    <>
      {buildings.isError ? (
        <EmptyState>Couldn’t load buildings.</EmptyState>
      ) : !buildings.data ? (
        <KpiGrid>
          <Skeleton className="h-[92px] w-full rounded-card" label="Loading buildings" />
        </KpiGrid>
      ) : (
        <KpiGrid>
          {buildings.data.map((b) => (
            <Kpi key={b.id} value={`${b.occupiedCount} / ${b.unitCount}`} label={`${b.name}: units occupied`} />
          ))}
        </KpiGrid>
      )}

      <FormField label="Search units" hint="Unit code or occupant name" className="mb-3 max-w-panel">
        <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. A-1204 or Aisha" />
      </FormField>
      {buildings.data && buildings.data.length > 1 && (
        <ChipGroup className="mb-3">
          <Chip solid={!buildingId} aria-pressed={!buildingId} onClick={() => setBuildingId('')}>
            All buildings
          </Chip>
          {buildings.data.map((b) => (
            <Chip key={b.id} solid={buildingId === b.id} aria-pressed={buildingId === b.id} onClick={() => setBuildingId(b.id)}>
              {b.name}
            </Chip>
          ))}
        </ChipGroup>
      )}

      {units.isError ? (
        <EmptyState>Couldn’t load units.</EmptyState>
      ) : !units.data ? (
        <Skeleton className="h-touch w-full" label="Loading units" />
      ) : (
        <UnitsTable units={units.data} filtered={!!buildingId || !!q.trim()} />
      )}
    </>
  );
}
