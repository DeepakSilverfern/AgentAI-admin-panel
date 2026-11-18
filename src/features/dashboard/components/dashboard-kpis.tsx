import { Kpi, KpiGrid } from '@/components/ui/kpi';
import { Skeleton } from '@/components/ui/skeleton';
import type { DashboardCounts } from '../types';

/**
 * Four live counts from GET /v1/dashboard, then the mockup's two demo figures.
 * The backend does not serve the last two yet, so they carry the "Sample" pill.
 */
export function DashboardKpis({ counts }: { counts: DashboardCounts | undefined }) {
  if (!counts) {
    return (
      <KpiGrid>
        <Skeleton className="h-[92px] w-full rounded-card" label="Loading counts" />
      </KpiGrid>
    );
  }
  return (
    <KpiGrid>
      <Kpi value={counts.openRequests} label="Open requests" />
      <Kpi value={counts.urgent} label="Urgent issues" alert={counts.urgent > 0} />
      <Kpi value={counts.approvalsWaiting} label="Approvals waiting for you" />
      <Kpi value={counts.slaRisk} label="Work orders at SLA risk" alert={counts.slaRisk > 0} />
      <Kpi value="93%" label="Within SLA, last 30 days" sample />
      <Kpi value="4.6" label="Resident satisfaction" sample />
    </KpiGrid>
  );
}
