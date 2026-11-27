import type { ReactNode } from 'react';
import { Pill } from '@/components/ui/pill';
import { MuteToggle } from '@/components/voice/mute-toggle';
import { AccountMenu } from '../account-menu';
import { PropertySwitcher, type PropertyOption } from '../property-switcher';
import { SidebarNav, type NavItem } from '../sidebar-nav';
import { ThemeToggle } from '../theme-toggle';
import { TopBar } from '../top-bar';

export interface AppShellProps {
  userName: string;
  property: { current: string; options: PropertyOption[]; onChange: (id: string) => void; disabled?: boolean };
  nav: { items: NavItem[]; currentHref: string };
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  muted: boolean;
  onToggleMute: () => void;
  muteDisabled?: boolean;
  /** Socket state; shows a notice while live updates are paused. */
  live: 'connecting' | 'connected' | 'disconnected';
  onSignOut: () => void;
  children: ReactNode;
}

const PORTAL_LABEL = 'Admin portal';

/**
 * Admin portal frame (mockup .shell): full-height navy side navigation on the left; on the right a sticky
 * top bar (property pill; live notice, theme, mute, account menu) above the main content. Presentational.
 */
export function AppShell({
  userName,
  property,
  nav,
  theme,
  onToggleTheme,
  muted,
  onToggleMute,
  muteDisabled,
  live,
  onSignOut,
  children,
}: AppShellProps) {
  const propertyName = property.options.find((p) => p.id === property.current)?.name ?? '';
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-toast focus:rounded-control focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="grid min-h-screen grid-cols-[252px_minmax(0,1fr)] rail:grid-cols-[80px_minmax(0,1fr)] bar:grid-cols-1">
        <div className="sticky top-0 z-topbar h-screen bar:fixed bar:inset-x-0 bar:bottom-0 bar:top-auto bar:h-auto">
          <SidebarNav
            heading={propertyName}
            portalLabel={PORTAL_LABEL}
            items={nav.items}
            currentHref={nav.currentHref}
            user={{ name: userName, detail: propertyName, onSignOut }}
          />
        </div>
        <div className="flex min-w-0 flex-col">
          <TopBar
            context={
              <PropertySwitcher
                properties={property.options}
                currentId={property.current}
                onChange={property.onChange}
                disabled={property.disabled}
              />
            }
          >
            {live === 'disconnected' && (
              <Pill tone="danger" role="status">
                Live updates paused
              </Pill>
            )}
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <MuteToggle muted={muted} onToggle={onToggleMute} disabled={muteDisabled} />
            <AccountMenu name={userName} detail={propertyName} portalLabel={PORTAL_LABEL} onSignOut={onSignOut} />
          </TopBar>
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto w-full min-w-0 max-w-page px-6.5 pb-[48px] pt-6.5 outline-none bar:px-3.5 bar:pb-[110px] bar:pt-4"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
