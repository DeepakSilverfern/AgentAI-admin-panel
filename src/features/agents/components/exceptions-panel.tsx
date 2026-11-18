import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { List, ListItem } from '@/components/ui/list';
import { Pill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { timeAgo } from '@/lib/format';
import type { AgentException } from '../hooks/use-agent-centre';

export interface ExceptionsPanelProps {
  exceptions: AgentException[] | undefined;
  failed?: boolean;
  now?: Date;
}

/** Statuses that mean a person has it in hand (mockup: granted, Answered, Assigned); everything else still needs attention. */
const HANDLED = /granted|answered|assigned|taken|resolved|closed/i;

/** Exceptions and handoffs (mockup aAgents): unregistered visitors, handoffs to people, missed and reopened visits. */
export function ExceptionsPanel({ exceptions, failed, now }: ExceptionsPanelProps) {
  let body;
  if (failed) body = <EmptyState>Couldn’t load exceptions.</EmptyState>;
  else if (!exceptions) body = <Skeleton className="h-touch w-full" label="Loading exceptions" />;
  else if (!exceptions.length)
    body = (
      <EmptyState>
        No exceptions. Try pausing an agent, asking about something the policies don’t cover, or logging an unregistered visitor at the
        concierge desk.
      </EmptyState>
    );
  else
    body = (
      <List label="Exceptions and handoffs">
        {exceptions.map((x) => (
          <ListItem
            key={`${x.kind}-${x.id}`}
            title={x.text}
            meta={`${x.reference} · ${timeAgo(x.createdAt, now)}`}
            trailing={<Pill tone={HANDLED.test(x.status) ? 'success' : 'danger'}>{x.status}</Pill>}
          />
        ))}
      </List>
    );

  return (
    <Card variant="panel" title="Exceptions and handoffs">
      {body}
    </Card>
  );
}
