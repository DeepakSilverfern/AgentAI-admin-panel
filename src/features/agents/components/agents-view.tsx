'use client';

import { useCallback, useState } from 'react';
import { CardGrid } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Toast } from '@/components/ui/toast';
import { useAgentActions } from '@/hooks/use-agent-actions';
import { useHashFocus } from '@/hooks/use-hash-focus';
import { useAgentCentre, useSetAgentActive, type AgentStatus } from '../hooks/use-agent-centre';
import { ActionsPanel } from './actions-panel';
import { AgentCard } from './agent-card';
import { ExceptionsPanel } from './exceptions-panel';

/**
 * AI Agent Centre (mockup aAgents): one card per agent with Pause / Resume, the actions feed (filterable by
 * agent, each with its reasoning and source), and exceptions and handoffs. /agents#<agent id> highlights a card.
 */
export function AgentsView({ canPause }: { canPause: boolean }) {
  const centre = useAgentCentre();
  const [filter, setFilter] = useState<string | null>(null);
  const actions = useAgentActions({ agent: filter ?? undefined, limit: 30 });
  const setActive = useSetAgentActive();
  const [toast, setToast] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const focusId = useHashFocus(!!centre.data);

  const toggle = (agent: AgentStatus) => {
    const active = !agent.active;
    setActive.mutate(
      { id: agent.id, active },
      {
        onSuccess: () =>
          setToast(active ? `${agent.name} resumed.` : `${agent.name} paused. Its requests go to the concierge desk until you resume it.`),
        onError: (err) => setToast(err.message),
      },
    );
  };

  let cards;
  if (centre.isError) cards = <EmptyState>Couldn’t load the agents.</EmptyState>;
  else if (!centre.data) cards = <Skeleton className="h-40 w-full" label="Loading agents" />;
  else
    cards = (
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3">
        {centre.data.agents.map((a) => (
          <AgentCard
            key={a.id}
            agent={a}
            highlighted={a.id === focusId}
            selected={a.id === filter}
            canToggle={canPause}
            busy={setActive.isPending && setActive.variables?.id === a.id}
            onViewActions={setFilter}
            onToggle={toggle}
          />
        ))}
      </div>
    );

  return (
    <>
      {cards}
      <CardGrid className="mt-4">
        <ActionsPanel actions={actions.data} failed={actions.isError} filter={filter} onShowAll={() => setFilter(null)} />
        <ExceptionsPanel exceptions={centre.data?.exceptions} failed={centre.isError} />
      </CardGrid>
      <Toast message={toast} onDismiss={dismissToast} />
    </>
  );
}
