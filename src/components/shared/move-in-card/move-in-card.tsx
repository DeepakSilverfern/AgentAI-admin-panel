import { Card } from '@/components/ui/card';
import { List, ListItem } from '@/components/ui/list';
import { Pill } from '@/components/ui/pill';
import type { paths } from '@/lib/api/schema';

export type MoveIn = paths['/v1/properties/units/{id}']['get']['responses'][200]['content']['application/json']['moveIns'][number];

/** A booked move-in and its preparation tasks. */
export function MoveInCard({ moveIn }: { moveIn: MoveIn }) {
  return (
    <Card variant="panel" title={`Move-in ${moveIn.reference}`} actions={<Pill tone="info">{moveIn.status}</Pill>}>
      <p className="mb-2 text-small text-muted">
        {moveIn.residentName} · {moveIn.slotLabel}
      </p>
      <List label={`Move-in ${moveIn.reference} tasks`}>
        {moveIn.tasks.map((t) => (
          <ListItem key={t.id} title={t.title} meta={t.owner} trailing={<Pill tone={t.isDone ? 'success' : 'neutral'}>{t.isDone ? 'Done' : 'To do'}</Pill>} />
        ))}
      </List>
    </Card>
  );
}
