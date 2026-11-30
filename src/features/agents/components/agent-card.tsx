import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';
import type { AgentStatus } from '../hooks/use-agent-centre';

export interface AgentCardProps {
  agent: AgentStatus;
  /** Opened from a link or voice command (/agents#<id>). */
  highlighted?: boolean;
  /** Saving a pause or resume for this agent. */
  busy?: boolean;
  /** The feed is showing only this agent. */
  selected?: boolean;
  /** Shows Pause / Resume (property admins only; the backend enforces it). */
  canToggle?: boolean;
  onViewActions: (id: string) => void;
  onToggle: (agent: AgentStatus) => void;
}

const count = (n: number) => n.toLocaleString('en-GB');
const pct = (r: number) => `${Math.round(r * 100)}%`;

/** "6 actions today · 186 handled in 30 days" */
export function agentStats(a: AgentStatus): string {
  return `${count(a.actionsToday)} actions today · ${count(a.handled30Days)} handled in 30 days`;
}

/** "94% completed · 6% handed to people", from the backend's 30-day rates; null with no runs. */
export function agentRates(a: AgentStatus): string | null {
  const parts = [
    a.successRate != null ? `${pct(a.successRate)} completed` : null,
    a.handoffRate != null ? `${pct(a.handoffRate)} handed to people` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

/** One agent in the AI Agent Centre (mockup aAgents .agentcard): status, stats, View actions, Pause / Resume. */
export function AgentCard({ agent, highlighted, busy, selected, canToggle = true, onViewActions, onToggle }: AgentCardProps) {
  const rates = agentRates(agent);
  return (
    <Card
      as="article"
      id={agent.id}
      aria-label={agent.name}
      inactive={!agent.active}
      highlight={highlighted ? 'agent' : undefined}
      title={agent.name}
      actions={<Pill tone={agent.active ? 'success' : 'danger'}>{agent.active ? 'Active' : 'Paused'}</Pill>}
      className="flex scroll-mt-7 flex-col gap-2.5"
    >
      <div className="text-small text-muted">
        {agentStats(agent)} {agent.sampleBaseline > 0 && <Pill tone="sample">Sample</Pill>}
      </div>
      {rates && <div className="text-small text-muted">{rates}</div>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" aria-pressed={selected} onClick={() => onViewActions(agent.id)}>
          View actions
        </Button>
        {canToggle && <Link href={`/agents/builtin/${agent.id}`} className="inline-flex min-h-touch items-center rounded-control border border-btn-border bg-btn px-3 text-small font-semibold text-ink">Edit agent</Link>}
        {canToggle && (
          <Button size="sm" variant={agent.active ? 'secondary' : 'primary'} disabled={busy} onClick={() => onToggle(agent)}>
            {agent.active ? 'Pause agent' : 'Resume agent'}
          </Button>
        )}
      </div>
    </Card>
  );
}
