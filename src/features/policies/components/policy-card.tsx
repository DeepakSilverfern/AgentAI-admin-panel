'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { AccordionItem } from '@/components/ui/accordion';
import { ChipGroup } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { BulletList, List, ListItem } from '@/components/ui/list';
import { Pill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDay } from '@/lib/format';
import { usePolicyVersions, type Policy } from '../hooks/use-policies';

/** "Max dog weight without exception: 25 kg" */
const parameterText = (p: Policy['parameters'][number]) => `${p.label}: ${p.value}${p.unit ? ` ${p.unit}` : ''}`;

function VersionHistory({ policy }: { policy: Policy }) {
  const versions = usePolicyVersions(policy.id, true);
  if (versions.isError) return <EmptyState>Couldn’t load the version history.</EmptyState>;
  if (!versions.data) return <Skeleton className="h-touch w-full" label="Loading version history" />;
  return (
    <List label={`Version history of ${policy.title}`} className="mt-2">
      {versions.data.map((v) => {
        const current = v.status === 'Published';
        return (
          <ListItem
            key={v.versionId}
            title={v.version}
            meta={[v.changeNote || (current ? policy.origin : null), v.publishedAt ? `Published ${formatDay(v.publishedAt)}` : null].filter(Boolean).join(' · ')}
            trailing={current ? <Pill tone="success">Current</Pill> : <Pill>Superseded</Pill>}
          />
        );
      })}
    </List>
  );
}

export interface PolicyCardProps {
  policy: Policy;
  /** Opens the version history straight away (after publishing a version). */
  historyOpen?: boolean;
  /** Starts expanded (the first policy, or one just published). */
  defaultOpen?: boolean;
}

/**
 * A published policy as an accordion row (mockup aPolicies .acc): title and version pill; expanded, its source,
 * parameters, rules, approvals, Edit and Version history.
 */
export function PolicyCard({ policy: p, historyOpen = false, defaultOpen = false }: PolicyCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(defaultOpen || historyOpen);
  const [open, setOpen] = useState(historyOpen);
  // The publish redirect can land after the list has already refetched, so open on the change, not only on mount.
  useEffect(() => {
    if (historyOpen) {
      setOpen(true);
      setExpanded(true);
    }
  }, [historyOpen]);
  const updated = p.publishedAt ? ` · updated ${formatDay(p.publishedAt)}` : '';

  return (
    <AccordionItem
      id={p.id}
      title={p.title}
      open={expanded}
      onToggle={() => setExpanded((e) => !e)}
      trailing={<Pill tone="success">Published {p.version}</Pill>}
    >
      <p className="mb-2.5 text-small text-muted">
        {`${p.source}${updated}`} · {`${p.origin}${p.custom ? ' · added by admin' : ''}`}
      </p>
      {p.parameters.length > 0 && (
        <ChipGroup className="mb-1.5">
          {p.parameters.map((x) => (
            <Pill key={x.key} tone="info">
              {parameterText(x)}
            </Pill>
          ))}
        </ChipGroup>
      )}
      <BulletList label={`Rules of ${p.title}`} items={p.rules} />
      {p.approvals.length > 0 && (
        <p className="mt-2 text-small">
          <b>Approvals:</b> {p.approvals.map((a) => `${a.when} → ${a.approver}`).join('; ')}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <Button size="sm" aria-label={`Edit ${p.title}`} onClick={() => router.push(`/policies/${p.id}/edit`)}>
          Edit
        </Button>
        <Button size="sm" aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} version history of ${p.title}`} onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide history' : 'Version history'}
        </Button>
      </div>
      {open && <VersionHistory policy={p} />}
    </AccordionItem>
  );
}
