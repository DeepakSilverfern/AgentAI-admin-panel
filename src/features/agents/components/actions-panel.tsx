import { AgentTrace, type AgentTraceStep } from '@/components/ui/agent-trace';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { FeedItem, List } from '@/components/ui/list';
import { AgentPill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import type { AgentAction } from '@/hooks/use-agent-actions';
import { agentShortName } from '@/lib/agent-names';
import { timeAgo } from '@/lib/format';

export interface ActionsPanelProps {
  actions: AgentAction[] | undefined;
  failed?: boolean;
  /** Agent id the feed is filtered to, or null for all agents. */
  filter: string | null;
  onShowAll: () => void;
  now?: Date;
}

/** Backend steps -> AgentTrace steps. A step's own source is kept with its text so the reasoning shows where each check came from. */
export function traceSteps(action: AgentAction): AgentTraceStep[] {
  return action.steps.map((s) => {
    const text = s.detail ?? s.tool ?? '';
    const withSource = s.source && !text.includes(s.source) ? `${text}${text ? ' ' : ''}(${s.source})` : text;
    return { stage: s.stage, text: s.status === 'error' ? `${withSource} Failed.`.trim() : withSource };
  });
}

/** "Source: Community Handbook v3.2, §7.1 · Outcome: Pending approval" */
export function actionMeta(a: AgentAction): string {
  return `Source: ${a.sources.length ? a.sources.join('; ') : '—'} · Outcome: ${a.outcome || '—'}`;
}

/** Actions feed (mockup aAgents): what each agent did, who for, on what source, with its reasoning. */
export function ActionsPanel({ actions, failed, filter, onShowAll, now }: ActionsPanelProps) {
  let body;
  if (failed) body = <EmptyState>Couldn’t load agent actions.</EmptyState>;
  else if (!actions) body = <Skeleton className="h-touch w-full" label="Loading agent actions" />;
  else if (!actions.length) body = <EmptyState>No actions yet.</EmptyState>;
  else
    body = (
      <List label="Agent actions">
        {actions.map((a) => (
          <FeedItem
            key={`${a.kind}-${a.id}`}
            tag={
              <>
                <AgentPill agent={agentShortName(a.agent)} />
                <span className="text-small text-muted">{a.actor}</span>
              </>
            }
            time={timeAgo(a.occurredAt, now)}
            dateTime={a.occurredAt}
            meta={actionMeta(a)}
            footer={
              a.steps.length > 0 && (
                <AgentTrace steps={traceSteps(a)} source={a.sources.join('; ') || null} live={a.status === 'running'} summary="Show reasoning" />
              )
            }
          >
            {a.action}
          </FeedItem>
        ))}
      </List>
    );

  return (
    <Card
      variant="panel"
      title={filter ? `Actions: ${agentShortName(filter)}` : 'Actions'}
      actions={
        filter && (
          <Button size="sm" onClick={onShowAll}>
            Show all
          </Button>
        )
      }
    >
      {body}
    </Card>
  );
}
