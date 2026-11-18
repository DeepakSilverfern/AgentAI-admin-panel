import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { List, ListItem } from '@/components/ui/list';
import { Skeleton } from '@/components/ui/skeleton';
import { agentShortName } from '@/lib/agent-names';
import type { Approval } from '../hooks/use-pending-approvals';

export interface DecisionPanelProps {
  approvals: Approval[] | undefined;
  failed?: boolean;
  onReview: (id: string) => void;
}

function meta(a: Approval): string {
  return [a.type, a.requesterName, a.agent ? `from ${agentShortName(a.agent)} agent` : null].filter(Boolean).join(' · ');
}

/** "Waiting for your decision": pending approvals agents prepared but can't decide. */
export function DecisionPanel({ approvals, failed, onReview }: DecisionPanelProps) {
  let body;
  if (failed) body = <EmptyState>Couldn’t load approvals.</EmptyState>;
  else if (!approvals) body = <Skeleton className="h-touch w-full" label="Loading approvals" />;
  else if (!approvals.length) body = <EmptyState>Nothing waiting.</EmptyState>;
  else
    body = (
      <List label="Approvals waiting">
        {approvals.map((a) => (
          <ListItem
            key={a.id}
            title={a.title}
            meta={meta(a)}
            trailing={
              <Button size="sm" onClick={() => onReview(a.id)} aria-label={`Review ${a.title}`}>
                Review
              </Button>
            }
          />
        ))}
      </List>
    );
  return (
    <Card variant="panel" title="Waiting for your decision">
      {body}
    </Card>
  );
}
