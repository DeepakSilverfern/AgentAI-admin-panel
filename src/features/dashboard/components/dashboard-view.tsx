'use client';

import { useRouter } from 'next/navigation';
import { CardGrid } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { useAgentActivity } from '../hooks/use-agent-activity';
import { useDashboard } from '../hooks/use-dashboard';
import { usePendingApprovals } from '../hooks/use-pending-approvals';
import { ActivityPanel } from './activity-panel';
import { AtRiskPanel } from './at-risk-panel';
import { DashboardKpis } from './dashboard-kpis';
import { DecisionPanel } from './decision-panel';
import { EmergencyBanners } from './emergency-banners';

/**
 * Community overview (mockup aDash). Every count and list comes from the resident-backend;
 * the shell's useLiveEvents invalidates these queries, so new approvals and work order changes
 * appear without a reload.
 */
export function DashboardView() {
  const router = useRouter();
  const dashboard = useDashboard();
  const approvals = usePendingApprovals();
  const activity = useAgentActivity(6);

  return (
    <>
      {dashboard.isError ? (
        <EmptyState>Couldn’t load the community overview. It will retry when the connection is back.</EmptyState>
      ) : (
        <>
          <EmergencyBanners urgent={dashboard.data?.urgent ?? []} />
          <DashboardKpis counts={dashboard.data?.counts} />
        </>
      )}
      <CardGrid>
        <DecisionPanel approvals={approvals.data} failed={approvals.isError} onReview={(id) => router.push(`/approvals#${id}`)} />
        <AtRiskPanel atRisk={dashboard.data?.atRisk} />
      </CardGrid>
      <CardGrid className="mt-4">
        <ActivityPanel actions={activity.data} failed={activity.isError} />
      </CardGrid>
    </>
  );
}
