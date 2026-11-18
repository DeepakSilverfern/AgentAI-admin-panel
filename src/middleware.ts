import { NextResponse, type NextRequest } from 'next/server';
import { ACCESS_COOKIE, PATHNAME_HEADER } from '@/lib/auth';


/**
 * Without an access cookie, try a refresh (the refresh cookie is scoped to /api/auth, so it can
 * only be read there); that route sends the user to /login if it fails. The dashboard layout still
 * verifies the session and role with GET /v1/me.
 */
export function middleware(req: NextRequest) {
  const next = req.nextUrl.pathname + req.nextUrl.search;
  if (!req.cookies.has(ACCESS_COOKIE)) {
    return NextResponse.redirect(new URL(`/api/auth/refresh?next=${encodeURIComponent(next)}`, req.url));
  }
  const headers = new Headers(req.headers);
  headers.set(PATHNAME_HEADER, next);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Everything except login, API routes, the dev demo page and static assets.
  matcher: ['/((?!login|api/|dev/|_next/|favicon|.*\\.[a-z0-9]+$).*)'],
};
