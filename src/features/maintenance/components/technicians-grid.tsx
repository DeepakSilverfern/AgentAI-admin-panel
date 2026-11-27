import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Pill } from '@/components/ui/pill';
import type { Technician } from '../hooks/use-maintenance';

/** "HVAC, General · Tower A · 07:00–16:00" */
export function technicianMeta(t: Technician): string {
  return [t.skills.join(', '), t.building, t.shift].filter(Boolean).join(' · ');
}

/** Technician cards with open jobs; the backend decides when someone is overloaded. */
export function TechniciansGrid({ technicians }: { technicians: Technician[] }) {
  if (!technicians.length) return <EmptyState>No technicians at this property.</EmptyState>;
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
      {technicians.map((t) => (
        <Card key={t.staffId} title={t.name} actions={<Pill tone={t.isOverloaded ? 'danger' : 'success'}>{t.openJobs} open</Pill>}>
          <p className="text-small text-muted">{technicianMeta(t)}</p>
        </Card>
      ))}
    </div>
  );
}
