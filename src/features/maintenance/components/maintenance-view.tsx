'use client';

import { useCallback, useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Toast } from '@/components/ui/toast';
import { useReassign, useRiskReview, useTechnicians, useWorkOrders, type WorkOrder } from '../hooks/use-maintenance';
import { MissedVisitBanners } from './missed-visit-banners';
import { RiskReviewPanel } from './risk-review-panel';
import { TechniciansGrid } from './technicians-grid';
import { WorkOrdersTable } from './work-orders-table';

/**
 * Maintenance (mockup aMaint): missed-visit banners with the backend's suggested reassignment,
 * the Work Order agent's risk review on request, the work orders table and technician workload.
 */
export function MaintenanceView() {
  const workOrders = useWorkOrders();
  const technicians = useTechnicians();
  const risk = useRiskReview();
  const reassign = useReassign();
  const [toast, setToast] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const onReassign = (w: WorkOrder) => {
    const s = w.suggestedReassignment;
    if (!s) return;
    reassign.mutate(
      { id: w.id, staffId: s.staffId, visitWindow: s.visitWindow },
      {
        onSuccess: () => setToast(`Reassigned ${w.reference} to ${s.name}, ${s.visitWindow}. The resident has been told.`),
        onError: (err) => setToast(err.message),
      },
    );
  };

  return (
    <>
      <PageHeader
        title="Maintenance"
        description="Work orders, technicians and SLAs."
        actions={
          <Button variant="primary" onClick={() => risk.mutate()} disabled={risk.isPending} aria-busy={risk.isPending || undefined}>
            Which tasks are at risk today?
          </Button>
        }
      />
      {workOrders.data && <MissedVisitBanners workOrders={workOrders.data} busyId={reassign.isPending ? reassign.variables?.id : null} onReassign={onReassign} />}
      {risk.isError && <EmptyState>{risk.error.message}</EmptyState>}
      {risk.data && <RiskReviewPanel review={risk.data} />}

      {workOrders.isError ? (
        <EmptyState>Couldn’t load work orders.</EmptyState>
      ) : !workOrders.data ? (
        <Skeleton className="h-40 w-full" label="Loading work orders" />
      ) : (
        <WorkOrdersTable workOrders={workOrders.data} />
      )}

      <h2 className="mb-2.5 mt-5 text-section font-heading">Technicians</h2>
      {technicians.isError ? (
        <EmptyState>Couldn’t load technicians.</EmptyState>
      ) : !technicians.data ? (
        <Skeleton className="h-20 w-full" label="Loading technicians" />
      ) : (
        <TechniciansGrid technicians={technicians.data} />
      )}
      <Toast message={toast} onDismiss={dismissToast} />
    </>
  );
}
