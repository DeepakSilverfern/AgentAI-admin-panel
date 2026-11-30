'use client';

import { useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import type { NavIconName, NavItem } from '@/components/layout/sidebar-nav';
import { useDashboard } from '@/features/dashboard';
import { ADMIN_SUGGESTIONS, VoiceController } from '@/features/voice';
import { useLiveEvents } from '@/hooks/use-live-events';
import { useMute } from '@/hooks/use-mute';
import { useTheme } from '@/hooks/use-theme';
import { Toast } from '@/components/ui/toast';
import { adminProperties, canSee, pathAfterSwitch, type Me, type Screen } from '@/lib/auth';

const NAV: Array<{ screen: Screen; href: string; label: string; icon: NavIconName }> = [
  { screen: 'dashboard', href: '/', label: 'Dashboard', icon: 'dashboard' },
  { screen: 'agents', href: '/agents', label: 'AI Agent Centre', icon: 'agents' },
  { screen: 'approvals', href: '/approvals', label: 'Approvals', icon: 'approvals' },
  { screen: 'maintenance', href: '/maintenance', label: 'Maintenance', icon: 'maintenance' },
  { screen: 'knowledge', href: '/knowledge', label: 'Knowledge bases', icon: 'policies' },
  { screen: 'connections', href: '/connections', label: 'Connections', icon: 'connections' },
  { screen: 'workflows', href: '/workflows', label: 'Workflows', icon: 'agents' },
  { screen: 'deployments', href: '/deployments', label: 'Deployments', icon: 'connections' },
  { screen: 'properties', href: '/properties', label: 'Properties & Units', icon: 'properties' },
  { screen: 'residents', href: '/residents', label: 'Residents', icon: 'residents' },
  { screen: 'audit', href: '/audit', label: 'Audit log', icon: 'audit' },
];

/** Maintenance supervisors only see Maintenance, so only suggest what they can do there. */
const SUPERVISOR_SUGGESTIONS = ['Which tasks are at risk today?', 'Open maintenance'] as const;

function currentHref(pathname: string): string {
  if (pathname === '/') return '/';
  if(pathname.startsWith('/policies'))return '/knowledge';
  return NAV.find((n) => n.href !== '/' && (pathname === n.href || pathname.startsWith(`${n.href}/`)))?.href ?? pathname;
}

export interface DashboardShellProps {
  me: Me;
  socketUrl: string;
  children: ReactNode;
}

/** Wires session data, live events and preferences into the presentational AppShell. */
export function DashboardShell({ me, socketUrl, children }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggle: toggleTheme } = useTheme();
  const mute = useMute();
  const qc = useQueryClient();
  const live = useLiveEvents(socketUrl, me.propertyId);
  const [notice, setNotice] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);
  // Approvals waiting for this user: the backend's own count (dashboard needs admin:access).
  const dashboard = useDashboard(canSee(me.roles, 'dashboard'));

  const items: NavItem[] = NAV.filter((n) => canSee(me.roles, n.screen)).map((n) =>
    n.screen === 'approvals'
      ? { href: n.href, label: n.label, icon: n.icon, count: dashboard.data?.counts.approvalsWaiting, countLabel: 'approvals waiting for you' }
      : { href: n.href, label: n.label, icon: n.icon },
  );

  async function switchProperty(propertyId: string) {
    if (propertyId === me.propertyId) return;
    setSwitching(true);
    const res = await fetch('/api/auth/switch-property', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ propertyId }),
    }).catch(() => null);
    if (res?.status === 401) {
      router.replace('/login');
      return;
    }
    if (!res?.ok) {
      const body = (await res?.json().catch(() => null)) as { error?: { message?: string } } | null;
      setNotice(body?.error?.message ?? 'Couldn’t switch property. Try again.');
      setSwitching(false);
      return;
    }
    // Stay on the same list. Everything cached belongs to the old property: reset (not clear) so lists that
    // stay mounted drop their rows and refetch for the new property instead of keeping a detached query.
    router.replace(pathAfterSwitch(me, pathname, propertyId));
    router.refresh();
    void qc.resetQueries();
    setSwitching(false);
  }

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
        options: adminProperties(me),
        onChange: switchProperty,
        disabled: switching,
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
      <Toast message={notice} onDismiss={() => setNotice(null)} />
      <VoiceController
        muted={mute.muted}
        onToggleMute={mute.toggle}
        muteDisabled={!mute.ready || mute.saving}
        suggestions={canSee(me.roles, 'dashboard') ? ADMIN_SUGGESTIONS : SUPERVISOR_SUGGESTIONS}
      />
    </AppShell>
  );
}
