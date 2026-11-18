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
import { formatDay } from '@/lib/format';
import { documentKindLabel, fileSizeLabel, occupancyKindLabel, periodLabel, residentRoleLabel } from '@/lib/labels';
import { useResident } from '../hooks/use-residents';
import { OnboardingChecklistCard } from './onboarding-checklist-card';

const back = <TextLink href="/residents">All residents</TextLink>;

export function ResidentProfileView({ id }: { id: string }) {
  const resident = useResident(id);

  if (resident.isError)
    return (
      <>
        <PageHeader title="Resident" actions={back} />
        <EmptyState>{isNotFound(resident.error) ? 'This person isn’t a resident of the selected property.' : 'Couldn’t load this resident.'}</EmptyState>
      </>
    );
  if (!resident.data)
    return (
      <>
        <PageHeader title="Resident" actions={back} />
        <Skeleton className="h-touch w-full" label="Loading resident" />
      </>
    );

  const r = resident.data;
  const access = r.roles.length ? r.roles.map(residentRoleLabel).join(', ') : 'No app access';
  return (
    <>
      <PageHeader title={r.name} description={`${r.email} · ${access}${r.isActive ? '' : ' · Account disabled'}`} actions={back} />
      <CardGrid>
        <Card variant="panel" title="Occupancy">
          {r.occupancies.length ? (
            <List label="Occupancy">
              {r.occupancies.map((o) => (
                <ListItem
                  key={`${o.unitId}-${o.kind}`}
                  title={<TextLink href={`/properties/units/${o.unitId}`}>{`${o.unitCode}, ${o.buildingName}`}</TextLink>}
                  meta={[occupancyKindLabel(o.kind), o.leaseReference ? `Lease ${o.leaseReference}` : null, periodLabel(o.startsAt, o.endsAt)].filter(Boolean).join(' · ')}
                  trailing={<OccupancyPill status={o.status} />}
                />
              ))}
            </List>
          ) : (
            <EmptyState>Not linked to a unit.</EmptyState>
          )}
        </Card>
        <OnboardingChecklistCard onboarding={r.onboarding} />
        <Card variant="panel" title="Documents">
          {r.documents.length ? (
            <List label="Documents">
              {r.documents.map((d) => (
                <ListItem
                  key={d.id}
                  title={<TextLink href={`/api/v1/files/${d.id}`} newTab>{d.name}</TextLink>}
                  meta={`${documentKindLabel(d.kind)} · ${fileSizeLabel(d.byteLength)} · ${formatDay(d.createdAt)}`}
                />
              ))}
            </List>
          ) : (
            <EmptyState>No documents uploaded.</EmptyState>
          )}
        </Card>
        <Card variant="panel" title="Household">
          {r.household.length ? (
            <List label="Household">
              {r.household.map((h) => (
                <ListItem
                  key={`${h.residentId}-${h.unitCode}`}
                  title={<TextLink href={`/residents/${h.residentId}`}>{h.name}</TextLink>}
                  meta={`${occupancyKindLabel(h.kind)} · ${h.unitCode}`}
                  trailing={<OccupancyPill status={h.status} />}
                />
              ))}
            </List>
          ) : (
            <EmptyState>No one else is registered at their units.</EmptyState>
          )}
        </Card>
        {r.moveIns.map((m) => (
          <MoveInCard key={m.id} moveIn={m} />
        ))}
      </CardGrid>
      <CardGrid className="mt-4">
        <Card variant="panel" title={`Requests (${r.openRequests} open)`}>
          <RequestsTable caption={`Requests for ${r.name}`} requests={r.requests} />
        </Card>
      </CardGrid>
    </>
  );
}
