import 'server-only';

/** Server-side configuration. Never import from client components. */
export function apiUrl(): string {
  const url = process.env.API_URL;
  if (!url) throw new Error('API_URL is not set. Copy .env.example to .env.local.');
  return url.replace(/\/+$/, '');
}

export function socketUrl(): string {
  return (process.env.SOCKET_URL ?? apiUrl()).replace(/\/+$/, '');
}
