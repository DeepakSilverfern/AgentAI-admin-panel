import { Kpi, KpiGrid } from '@/components/ui/kpi';
import { Skeleton } from '@/components/ui/skeleton';
import type { DashboardCounts } from '../types';

/**
 * Four live counts from GET /v1/dashboard, then the mockup's two demo figures (mockup aDash row of five,
 * plus the Urgent issues tile the product owner kept). The backend does not serve the last two yet, so they
 * carry the "Sample" pill. Urgent work orders also show as emergency banners above this row.
 */
export function DashboardKpis({ counts }: { counts: DashboardCounts | undefined }) {
  if (!counts) {
    return (
      <KpiGrid columns={6}>
        <Skeleton className="h-[92px] w-full rounded-card" label="Loading counts" />
      </KpiGrid>
    );
  }
  return (
    <KpiGrid columns={6}>
      <Kpi value={counts.openRequests} label="Open requests" />
      <Kpi value={counts.urgent} label="Urgent issues" alert={counts.urgent > 0} />
      <Kpi value={counts.approvalsWaiting} label="Approvals waiting for you" />
      <Kpi value={counts.slaRisk} label="Work orders at SLA risk" alert={counts.slaRisk > 0} />
      <Kpi value="93%" label="Within SLA, last 30 days" sample />
      <Kpi value="4.6" label="Resident satisfaction" sample />
    </KpiGrid>
  );
}
