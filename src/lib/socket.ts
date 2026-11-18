'use client';

import { io, type Socket } from 'socket.io-client';

/** Short-lived access token for the socket handshake (the cookie itself is httpOnly). */
async function fetchSocketToken(): Promise<string | null> {
  let res = await fetch('/api/auth/socket-token', { credentials: 'same-origin', cache: 'no-store' });
  if (res.status === 401) {
    const refreshed = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' });
    if (!refreshed.ok) return null;
    res = await fetch('/api/auth/socket-token', { credentials: 'same-origin', cache: 'no-store' });
  }
  if (!res.ok) return null;
  const body = (await res.json()) as { token?: string };
  return body.token ?? null;
}

/**
 * Connects to the resident-backend Socket.IO server. auth is a function so every reconnect
 * fetches a fresh token (access tokens live 15 minutes).
 */
export function connectSocket(url: string): Socket {
  return io(url, {
    transports: ['websocket'],
    withCredentials: false,
    auth: (cb) => {
      fetchSocketToken()
        .then((token) => cb({ token }))
        .catch(() => cb({}));
    },
  });
}
