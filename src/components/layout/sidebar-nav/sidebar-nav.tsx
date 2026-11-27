import Link from 'next/link';
import { LiveCountBadge } from '@/components/shared/live-count-badge';
import { cn } from '@/lib/cn';
import { initials } from '../account-menu/initials';
import { Brand } from '../brand-mark';
import { NavIcon, type NavIconName } from './nav-icons';

export interface NavItem {
  href: string;
  label: string;
  /** Shown beside the label, and on its own in the icon rail and bottom bar. */
  icon?: NavIconName;
  count?: number | null;
  /** Spoken label for the count, e.g. "waiting". */
  countLabel?: string;
}

export interface SidebarNavUser {
  name: string;
  /** Second line under the name, e.g. the property. */
  detail?: string;
  onSignOut: () => void;
}

export interface SidebarNavProps {
  /** Current property name, shown under the product name. */
  heading: string;
  items: NavItem[];
  currentHref: string;
  /** Mono label above the items. */
  portalLabel?: string;
  /** Signed-in user block with sign out, at the bottom. */
  user?: SidebarNavUser;
  className?: string;
}

/**
 * Navy side navigation (mockup .sidenav): brand, portal label, items with icons and counts, user block.
 * 252px column on wide screens, 80px icon rail up to 1100px, bottom tab bar up to 760px.
 * The whole column is the "Admin" navigation landmark (brand and property included). On phones the user block
 * is hidden; the top bar's account menu offers sign out there. Positioning (sticky / fixed) is up to the parent.
 */
export function SidebarNav({ heading, items, currentHref, portalLabel = 'Admin portal', user, className }: SidebarNavProps) {
  return (
    <nav
      aria-label="Admin"
      className={cn(
        'flex h-full flex-col overflow-y-auto bg-nav px-3.5 pb-4 pt-4.5 text-navy-ink',
        'rail:items-center rail:px-2.5 rail:py-4',
        'bar:flex-row bar:items-stretch bar:gap-1 bar:overflow-hidden bar:px-2 bar:pb-[calc(8px+env(safe-area-inset-bottom,0px))] bar:pt-2',
        className,
      )}
    >
      <div className="border-b border-nav-hover px-1.5 pb-4.5 pt-0.5 rail:border-b-0 rail:px-0 rail:pb-3.5 rail:pt-0 bar:hidden">
        <Brand tone="navy" subtitle={heading} textClassName="rail:hidden" />
      </div>
      <div className="mx-1.5 mb-2.5 mt-4.5 flex items-center gap-2 font-mono text-eyebrow font-medium uppercase text-navy-label rail:hidden">
        <NavIcon name="admin" size={14} />
        <span>{portalLabel}</span>
      </div>
      <div className="flex flex-col gap-1 bar:min-w-0 bar:flex-1 bar:flex-row bar:overflow-x-auto">
        {items.map((item) => {
          const current = item.href === currentHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'relative flex min-h-touch items-center gap-3 rounded-control px-3 py-2.5 text-body font-semibold no-underline transition-colors',
                'rail:w-[52px] rail:justify-center rail:p-3',
                'bar:w-auto bar:min-w-[72px] bar:flex-[1_0_72px] bar:flex-col bar:gap-[3px] bar:px-1.5 bar:py-2',
                current ? 'bg-nav-current text-nav-current-ink shadow-nav-current' : 'text-nav-ink hover:bg-nav-hover hover:text-navy-ink',
              )}
            >
              <NavIcon name={item.icon ?? 'dot'} className="flex-none" />
              <span className="min-w-0 flex-1 truncate rail:sr-only bar:not-sr-only bar:max-w-[80px] bar:flex-none bar:text-[10.5px] bar:leading-tight">
                {item.label}
              </span>
              <LiveCountBadge
                count={item.count}
                label={item.countLabel ?? 'waiting'}
                inverted={current}
                className="rail:absolute rail:end-0 rail:top-0.5"
              />
            </Link>
          );
        })}
      </div>
      {user && (
        <div className="mt-auto pt-4 bar:hidden">
          <div className="flex items-center gap-2.5 rounded-inner bg-nav-user p-2.5 rail:flex-col rail:bg-transparent rail:p-0">
            <span
              aria-hidden="true"
              className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full bg-navy-3 text-label font-bold text-navy-ink"
            >
              {initials(user.name)}
            </span>
            <div className="min-w-0 flex-1 rail:hidden">
              <b className="block truncate text-meta">{user.name}</b>
              {user.detail && <small className="block truncate text-count text-navy-mute">{user.detail}</small>}
            </div>
            <button
              type="button"
              onClick={user.onSignOut}
              aria-label="Sign out"
              title={`Sign out ${user.name}`}
              className="grid h-touch w-touch flex-none place-items-center rounded-btn-sm border-0 bg-transparent text-navy-mute transition-colors hover:bg-nav-hover hover:text-navy-ink"
            >
              <NavIcon name="logout" size={16} className="rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
