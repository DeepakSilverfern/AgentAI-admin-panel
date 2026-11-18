import { cn } from '@/lib/cn';

export interface KeyValueListProps {
  /** [label, value] pairs, shown in order. */
  items: ReadonlyArray<readonly [string, string]>;
  /** Accessible name for the list. */
  label?: string;
  className?: string;
}

/** Two-column label / value list (mockup .kv), e.g. the details an agent gathered for an approval. */
export function KeyValueList({ items, label, className }: KeyValueListProps) {
  if (!items.length) return null;
  return (
    <dl aria-label={label} className={cn('grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1 text-meta', className)}>
      {items.map(([key, value], i) => (
        <div key={`${key}-${i}`} className="contents">
          <dt className="text-muted">{key}</dt>
          <dd className="m-0 font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
