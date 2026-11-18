import { Card } from '@/components/ui/card';
import { List, ListItem } from '@/components/ui/list';
import { AgentPill } from '@/components/ui/pill';
import { StatusIcon } from '@/components/ui/status-icon';
import type { RiskItem, RiskReview } from '../hooks/use-maintenance';

function title(item: RiskItem) {
  if (item.workOrder) {
    const where = item.workOrder.unitCode ?? item.workOrder.location;
    return (
      <>
        <b className="font-semibold">{item.workOrder.reference}</b> <span className="font-normal">{item.workOrder.title}</span>
        {where && <span className="text-small font-normal text-muted"> ({where})</span>}
      </>
    );
  }
  if (item.technician)
    return (
      <>
        <b className="font-semibold">{item.technician.name}</b> <span className="font-normal">Carrying {item.technician.openJobs} open jobs</span>
      </>
    );
  return null;
}

/** "Tasks at risk today": the Work Order agent's recommendations, in the order the backend lists them. */
export function RiskReviewPanel({ review }: { review: RiskReview }) {
  return (
    <Card
      variant="panel"
      highlight="agent"
      className="mb-4"
      aria-label="Tasks at risk today"
      title={
        <>
          <AgentPill agent="Work order" suffix /> Tasks at risk today
        </>
      }
    >
      <List label="Tasks at risk">
        {review.items.length ? (
          review.items.map((item, i) => (
            <ListItem
              key={`${item.kind}-${item.workOrder?.id ?? item.technician?.staffId}-${i}`}
              leading={<StatusIcon tone="blocked" label="At risk" />}
              plain
              title={title(item)}
              meta={<span className="text-ink">{item.recommendation}</span>}
            />
          ))
        ) : (
          <ListItem plain title="No risks found." />
        )}
      </List>
      <p className="mt-1.5 text-small text-muted">Based on {review.basedOn.charAt(0).toLowerCase() + review.basedOn.slice(1)}.</p>
    </Card>
  );
}
