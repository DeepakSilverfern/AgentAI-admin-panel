import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Pill } from '@/components/ui/pill';
import { MuteToggle } from '@/components/voice/mute-toggle';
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

/** Admin portal frame: top bar, left navigation, main content. Presentational. */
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
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-toast focus:rounded-control focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <TopBar subtitle="Admin portal">
        {live === 'disconnected' && (
          <Pill tone="danger" role="status">
            Live updates paused
          </Pill>
        )}
        <PropertySwitcher properties={property.options} currentId={property.current} onChange={property.onChange} disabled={property.disabled} />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <MuteToggle muted={muted} onToggle={onToggleMute} disabled={muteDisabled} />
        <Button onClick={onSignOut} title={`Signed in as ${userName}`}>
          Sign out
        </Button>
      </TopBar>
      <div className="mx-auto max-w-page px-5 pb-7 pt-5.5 narrow:px-2.5 narrow:pt-3">
        <div className="grid grid-cols-1 items-start gap-5.5 wide:grid-cols-[220px_minmax(0,1fr)]">
          <SidebarNav heading={propertyName} items={nav.items} currentHref={nav.currentHref} />
          <main id="main" tabIndex={-1} className="min-w-0 outline-none">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
