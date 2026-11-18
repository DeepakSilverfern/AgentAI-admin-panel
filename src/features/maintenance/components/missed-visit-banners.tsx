import { Banner } from '@/components/ui/banner';
import { Button } from '@/components/ui/button';
import type { WorkOrder } from '../hooks/use-maintenance';

export interface MissedVisitBannersProps {
  workOrders: WorkOrder[];
  /** Id of the work order being reassigned, to disable its button. */
  busyId?: string | null;
  onReassign: (workOrder: WorkOrder) => void;
}

/** "Missed visit MNT-2442: Ravi Kumar didn’t arrive for A-1204. Resident has been told and offered options." */
export function missedVisitText(w: WorkOrder): string {
  return `Missed visit ${w.reference}: ${w.technicianName ?? 'The technician'} didn’t arrive for ${w.unitCode ?? w.location ?? 'the visit'}. Resident has been told and offered options.`;
}

/** One agent banner per missed visit, with the backend's suggested reassignment (shown only to people who can reassign). */
export function MissedVisitBanners({ workOrders, busyId, onReassign }: MissedVisitBannersProps) {
  return (
    <>
      {workOrders
        .filter((w) => w.status === 'Missed')
        .map((w) => (
          <Banner
            key={w.id}
            tone="agent"
            action={
              w.suggestedReassignment && (
                <Button size="sm" disabled={busyId === w.id} onClick={() => onReassign(w)}>
                  Reassign to {w.suggestedReassignment.name}
                </Button>
              )
            }
          >
            {missedVisitText(w)}
          </Banner>
        ))}
    </>
  );
}
