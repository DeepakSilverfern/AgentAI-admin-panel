import { cn } from '@/lib/cn';

export interface LiveCountBadgeProps {
  count: number | null | undefined;
  /** Spoken label, e.g. "approvals waiting". The number is prepended. */
  label: string;
  className?: string;
}

/** Agent-coloured count bubble (nav items, tabs). Renders nothing for 0 or unknown. */
export function LiveCountBadge({ count, label, className }: LiveCountBadgeProps) {
  if (!count) return null;
  return (
    <span
      aria-label={`${count} ${label}`}
      className={cn(
        'inline-grid h-count min-w-count place-items-center rounded-full bg-count px-[5px] text-count font-bold text-count-ink',
        className,
      )}
    >
      {count}
    </span>
  );
}
