import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { List, ListItem } from '@/components/ui/list';
import { Pill, type PillTone } from '@/components/ui/pill';
import type { ResidentProfile } from '../hooks/use-residents';

type Onboarding = NonNullable<ResidentProfile['onboarding']>;
type ItemStatus = Onboarding['items'][number]['status'];

const STATUS: Record<ItemStatus, { label: string; tone: PillTone }> = {
  done: { label: 'Done', tone: 'success' },
  wait: { label: 'Waiting', tone: 'agent' },
  todo: { label: 'To do', tone: 'neutral' },
  blocked: { label: 'Blocked', tone: 'danger' },
  na: { label: 'Not needed', tone: 'neutral' },
};

/** The onboarding case checklist; readiness is the backend's call. */
export function OnboardingChecklistCard({ onboarding }: { onboarding: ResidentProfile['onboarding'] }) {
  if (!onboarding)
    return (
      <Card variant="panel" title="Onboarding checklist">
        <EmptyState>No onboarding case.</EmptyState>
      </Card>
    );
  return (
    <Card
      variant="panel"
      title="Onboarding checklist"
      actions={onboarding.ready ? <Pill tone="success">Ready to move in</Pill> : <Pill tone="info">{onboarding.status}</Pill>}
    >
      <List label={`Onboarding checklist ${onboarding.reference}`}>
        {onboarding.items.map((item) => (
          <ListItem key={item.key} title={item.label} trailing={<Pill tone={STATUS[item.status].tone}>{STATUS[item.status].label}</Pill>} />
        ))}
      </List>
    </Card>
  );
}
