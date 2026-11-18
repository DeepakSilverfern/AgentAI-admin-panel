'use client';

import { PageHeader } from '@/components/layout/page-header';
import { MoveInCard } from '@/components/shared/move-in-card';
import { OccupancyPill } from '@/components/shared/occupancy-pill';
import { RequestsTable } from '@/components/shared/requests-table';
import { Card, CardGrid } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { List, ListItem } from '@/components/ui/list';
import { Skeleton } from '@/components/ui/skeleton';
import { TextLink } from '@/components/ui/text-link';
import { isNotFound } from '@/lib/api/api-error';
import { occupancyKindLabel, periodLabel } from '@/lib/labels';
import { useUnit } from '../hooks/use-properties';

const back = <TextLink href="/properties">All units</TextLink>;

export function UnitDetailView({ id }: { id: string }) {
  const unit = useUnit(id);

  if (unit.isError)
    return (
      <>
        <PageHeader title="Unit" actions={back} />
        <EmptyState>{isNotFound(unit.error) ? 'This unit isn’t at the selected property.' : 'Couldn’t load this unit.'}</EmptyState>
      </>
    );
  if (!unit.data)
    return (
      <>
        <PageHeader title="Unit" actions={back} />
        <Skeleton className="h-touch w-full" label="Loading unit" />
      </>
    );

  const u = unit.data;
  return (
    <>
      <PageHeader
        title={`Unit ${u.code}`}
        description={[u.buildingName, u.floor ? `floor ${u.floor}` : null].filter(Boolean).join(' · ')}
        actions={
          <>
            <OccupancyPill status={u.occupancy} />
            {back}
          </>
        }
      />
      <CardGrid>
        <Card variant="panel" title="Occupants">
          {u.occupants.length ? (
            <List label="Occupants">
              {u.occupants.map((o) => (
                <ListItem
                  key={`${o.residentId}-${o.kind}`}
                  title={<TextLink href={`/residents/${o.residentId}`}>{o.name}</TextLink>}
                  meta={[occupancyKindLabel(o.kind), o.leaseReference ? `Lease ${o.leaseReference}` : null, periodLabel(o.startsAt, o.endsAt)].filter(Boolean).join(' · ')}
                  trailing={<OccupancyPill status={o.status} />}
                />
              ))}
            </List>
          ) : (
            <EmptyState>No one lives here.</EmptyState>
          )}
        </Card>
        {u.moveIns.length ? u.moveIns.map((m) => <MoveInCard key={m.id} moveIn={m} />) : (
          <Card variant="panel" title="Move-ins">
            <EmptyState>No move-ins booked.</EmptyState>
          </Card>
        )}
      </CardGrid>
      <CardGrid className="mt-4">
        <Card variant="panel" title={`Requests (${u.openRequests} open)`}>
          <RequestsTable caption={`Requests for ${u.code}`} requests={u.requests} />
        </Card>
      </CardGrid>
    </>
  );
}
