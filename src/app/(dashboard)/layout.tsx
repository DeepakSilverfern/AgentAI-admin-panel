import type { ReactNode } from 'react';
import { getMe } from '@/lib/api/me';
import { socketUrl } from '@/lib/env';
import { DashboardShell } from './dashboard-shell';

// Needs the session cookie on every request.
export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const me = await getMe();
  return (
    <DashboardShell me={me} socketUrl={socketUrl()}>
      {children}
    </DashboardShell>
  );
}
