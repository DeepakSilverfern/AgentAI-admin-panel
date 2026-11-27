import { cn } from '@/lib/cn';

export interface LiveCountBadgeProps {
  count: number | null | undefined;
  /** Spoken label, e.g. "approvals waiting". The number is prepended. */
  label: string;
  /** White badge with primary text, for use on the current (primary) nav item. */
  inverted?: boolean;
  className?: string;
}

/** Badge-coloured count bubble (nav items, tabs). Renders nothing for 0 or unknown. */
export function LiveCountBadge({ count, label, inverted, className }: LiveCountBadgeProps) {
  if (!count) return null;
  return (
    <span
      aria-label={`${count} ${label}`}
      className={cn(
        'inline-grid h-count min-w-count flex-none place-items-center rounded-full px-1.5 text-count font-bold',
        inverted ? 'bg-white text-primary' : 'bg-count text-count-ink',
        className,
      )}
    >
      {count}
    </span>
  );
}
