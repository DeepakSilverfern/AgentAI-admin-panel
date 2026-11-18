import { NextResponse, type NextRequest } from 'next/server';
import { backend } from '@/lib/api/server';
import { ACCESS_COOKIE, REFRESH_COOKIE, canUseAdminPanel } from '@/lib/auth';
import { setSessionCookies } from '@/lib/session';

const fail = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status });

/**
 * POST /api/auth/switch-property { propertyId }
 * Checks the user has an admin-panel role at the target property (from GET /v1/me) before moving the
 * session, so a switch never lands on a property this app would refuse.
 */
export async function POST(req: NextRequest) {
  const access = req.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!access || !refresh) return fail(401, 'UNAUTHENTICATED', 'Sign in again.');

  const body = (await req.json().catch(() => null)) as { propertyId?: unknown } | null;
  const propertyId = typeof body?.propertyId === 'string' ? body.propertyId : '';
  if (!propertyId) return fail(400, 'INVALID_REQUEST', 'Choose a property.');

  const me = await backend(access).GET('/v1/me');
  if (me.response.status === 401) return fail(401, 'UNAUTHENTICATED', 'Sign in again.');
  if (!me.data) return fail(502, 'BACKEND_UNAVAILABLE', 'Couldn’t switch property. Try again.');
  if (me.data.propertyId === propertyId) return new NextResponse(null, { status: 204 });
  const target = me.data.properties?.find((p) => p.id === propertyId);
  if (!target || !canUseAdminPanel(target.roles)) return fail(403, 'PROPERTY_FORBIDDEN', 'You can’t manage that property.');

  const switched = await backend(access).POST('/v1/auth/switch-property', { body: { refreshToken: refresh, propertyId } });
  if (!switched.data) {
    const status = switched.response.status;
    if (status === 401) return fail(401, 'UNAUTHENTICATED', 'Sign in again.');
    if (status === 403) return fail(403, 'PROPERTY_FORBIDDEN', 'You can’t manage that property.');
    return fail(502, 'BACKEND_UNAVAILABLE', 'Couldn’t switch property. Try again.');
  }
  const res = new NextResponse(null, { status: 204 });
  setSessionCookies(res, switched.data);
  return res;
}
