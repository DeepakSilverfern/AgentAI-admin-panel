import type { ReactNode } from 'react';
import { getMe } from '@/lib/api/me';
import { socketUrl } from '@/lib/env';
import { DashboardShell } from './dashboard-shell';

// Needs the session cookie on every request.
export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const me = await getMe();
  // GET /v1/me has no property name yet (contract gap, see README); show a neutral label until it does.
  const propertyName = 'Current property';
  return (
    <DashboardShell me={me} propertyName={propertyName} socketUrl={socketUrl()}>
      {children}
    </DashboardShell>
  );
}
