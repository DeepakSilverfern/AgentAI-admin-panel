import Link from 'next/link';
import { LiveCountBadge } from '@/components/shared/live-count-badge';
import { cn } from '@/lib/cn';

export interface NavItem {
  href: string;
  label: string;
  count?: number | null;
  /** Spoken label for the count, e.g. "waiting". */
  countLabel?: string;
}

export interface SidebarNavProps {
  /** Heading above the items: the current property name. */
  heading: string;
  items: NavItem[];
  currentHref: string;
}

/** Left navigation (horizontal scroll row below 961px), as in the mockup's admin portal. */
export function SidebarNav({ heading, items, currentHref }: SidebarNavProps) {
  return (
    <nav
      aria-label="Admin"
      className="flex gap-1 overflow-x-auto wide:sticky wide:top-[84px] wide:flex-col wide:gap-0.5 wide:overflow-visible"
    >
      <span className="hidden px-3 pb-0.5 pt-1.5 text-caption font-semibold text-muted wide:block">{heading}</span>
      {items.map((item) => {
        const current = item.href === currentHref;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? 'page' : undefined}
            className={cn(
              'flex min-h-touch items-center justify-between gap-2 whitespace-nowrap rounded-control px-3 py-2 font-semibold no-underline',
              current ? 'bg-nav-current text-nav-current-ink shadow-nav-current' : 'text-muted hover:text-ink',
            )}
          >
            {item.label}
            <LiveCountBadge count={item.count} label={item.countLabel ?? 'waiting'} />
          </Link>
        );
      })}
    </nav>
  );
}
