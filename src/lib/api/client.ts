'use client';

import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from './schema';

/**
 * Browser client. Calls go to this app's /api/v1/* proxy, which adds the access token from the
 * httpOnly cookie. On 401 it refreshes once (shared across concurrent calls) and retries; if the
 * refresh fails the user is sent to /login.
 */
let refreshing: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  refreshing ??= fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Pristine copies taken before sending, so a request with a body can be replayed after a refresh. */
const replays = new WeakMap<Request, Request>();

const refreshOn401: Middleware = {
  onRequest({ request }) {
    replays.set(request, request.clone());
    return request;
  },
  async onResponse({ request, response }) {
    const replay = replays.get(request);
    replays.delete(request);
    if (response.status !== 401 || !replay) return response;
    const ok = await refreshSession();
    if (!ok) {
      if (typeof window !== 'undefined') window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return response;
    }
    return fetch(replay);
  },
};

export const api = createClient<paths>({ baseUrl: '/api', credentials: 'same-origin' });
api.use(refreshOn401);
