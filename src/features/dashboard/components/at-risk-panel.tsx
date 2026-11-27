import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { List, ListItem } from '@/components/ui/list';
import { Pill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import type { DashboardWorkOrder } from '../types';

function meta(w: DashboardWorkOrder): string {
  return [w.reference, w.unitCode ?? w.location, w.technicianName ?? 'Unassigned'].filter(Boolean).join(' · ');
}

/** "At risk today": work orders the backend marks due within 4 hours or overdue. */
export function AtRiskPanel({ atRisk }: { atRisk: DashboardWorkOrder[] | undefined }) {
  let body;
  if (!atRisk) body = <Skeleton className="h-touch w-full" label="Loading work orders at risk" />;
  else if (!atRisk.length) body = <EmptyState>No SLA risks.</EmptyState>;
  else
    body = (
      <List label="Work orders at risk">
        {atRisk.map((w) => (
          <ListItem key={w.id} title={w.title} meta={meta(w)} trailing={w.slaText && <Pill tone={w.isOverdue ? 'danger' : 'warning'}>{w.slaText}</Pill>} />
        ))}
      </List>
    );
  return (
    <Card variant="panel" title="At risk today">
      {body}
    </Card>
  );
}
