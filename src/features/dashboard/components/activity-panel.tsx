import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { FeedItem, List } from '@/components/ui/list';
import { AgentPill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { agentShortName } from '@/lib/agent-names';
import { timeAgo } from '@/lib/format';
import type { AgentAction } from '../hooks/use-agent-activity';

export interface ActivityPanelProps {
  actions: AgentAction[] | undefined;
  failed?: boolean;
  now?: Date;
}

/** "Live agent activity": newest agent actions with their source. */
export function ActivityPanel({ actions, failed, now }: ActivityPanelProps) {
  let body;
  if (failed) body = <EmptyState>Couldn’t load agent activity.</EmptyState>;
  else if (!actions) body = <Skeleton className="h-touch w-full" label="Loading agent activity" />;
  else if (!actions.length) body = <EmptyState>No agent actions yet.</EmptyState>;
  else
    body = (
      <List label="Agent actions">
        {actions.map((a) => (
          <FeedItem
            key={`${a.kind}-${a.id}`}
            tag={<AgentPill agent={agentShortName(a.agent)} />}
            time={timeAgo(a.occurredAt, now)}
            dateTime={a.occurredAt}
            meta={`Source: ${a.sources.length ? a.sources.join('; ') : '—'}`}
          >
            {a.action}
          </FeedItem>
        ))}
      </List>
    );
  return (
    <Card variant="panel" title="Live agent activity">
      {body}
    </Card>
  );
}
