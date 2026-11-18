import 'server-only';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { canSee, canUseAdminPanel, PATHNAME_HEADER, type Me, type Screen } from '../auth';
import { backendForRequest } from './server';

/**
 * Current user for this request (deduplicated across layout and page). Redirects to refresh on an
 * expired session and ends the session for accounts without an admin-panel role.
 */
export const getMe = cache(async (): Promise<Me> => {
  const client = await backendForRequest();
  const { data, response } = await client.GET('/v1/me');
  if (response.status === 401 || !data) {
    if (response.status !== 401) throw new Error(`GET /v1/me failed with ${response.status}`);
    const next = (await headers()).get(PATHNAME_HEADER) ?? '/';
    redirect(`/api/auth/refresh?next=${encodeURIComponent(next)}`);
  }
  if (!canUseAdminPanel(data.roles)) redirect('/api/auth/logout?reason=role');
  return data;
});

/** Guards a screen by role (the backend enforces the same rules on every call). */
export async function requireScreen(screen: Screen): Promise<Me> {
  const me = await getMe();
  if (!canSee(me.roles, screen)) notFound();
  return me;
}
