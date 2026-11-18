'use client';

import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import type { NavItem } from '@/components/layout/sidebar-nav';
import { useDashboard } from '@/features/dashboard';
import { useLiveEvents } from '@/hooks/use-live-events';
import { useMute } from '@/hooks/use-mute';
import { useTheme } from '@/hooks/use-theme';
import { canSee, type Me, type Screen } from '@/lib/auth';

const NAV: Array<{ screen: Screen; href: string; label: string }> = [
  { screen: 'dashboard', href: '/', label: 'Dashboard' },
  { screen: 'agents', href: '/agents', label: 'AI Agent Centre' },
  { screen: 'approvals', href: '/approvals', label: 'Approvals' },
  { screen: 'maintenance', href: '/maintenance', label: 'Maintenance' },
  { screen: 'policies', href: '/policies', label: 'Community policies' },
  { screen: 'properties', href: '/properties', label: 'Properties & Units' },
  { screen: 'residents', href: '/residents', label: 'Residents' },
  { screen: 'audit', href: '/audit', label: 'Audit log' },
];

function currentHref(pathname: string): string {
  if (pathname === '/') return '/';
  return NAV.find((n) => n.href !== '/' && (pathname === n.href || pathname.startsWith(`${n.href}/`)))?.href ?? pathname;
}

export interface DashboardShellProps {
  me: Me;
  propertyName: string;
  socketUrl: string;
  children: ReactNode;
}

/** Wires session data, live events and preferences into the presentational AppShell. */
export function DashboardShell({ me, propertyName, socketUrl, children }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggle: toggleTheme } = useTheme();
  const mute = useMute();
  const live = useLiveEvents(socketUrl);
  // Approvals waiting for this user: the backend's own count (dashboard needs admin:access).
  const dashboard = useDashboard(canSee(me.roles, 'dashboard'));

  const items: NavItem[] = NAV.filter((n) => canSee(me.roles, n.screen)).map((n) =>
    n.screen === 'approvals'
      ? { href: n.href, label: n.label, count: dashboard.data?.counts.approvalsWaiting, countLabel: 'approvals waiting for you' }
      : { href: n.href, label: n.label },
  );

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    router.replace('/login');
    router.refresh();
  }

  return (
    <AppShell
      userName={me.name}
      property={{
        current: me.propertyId,
        // The contract has no property list yet, so only the signed-in property is offered.
        options: [{ id: me.propertyId, name: propertyName }],
        onChange: () => {},
      }}
      nav={{ items, currentHref: currentHref(pathname) }}
      theme={theme}
      onToggleTheme={toggleTheme}
      muted={mute.muted}
      onToggleMute={mute.toggle}
      muteDisabled={!mute.ready || mute.saving}
      live={live}
      onSignOut={signOut}
    >
      {children}
    </AppShell>
  );
}
