/** Times are stored UTC and shown in Asia/Dubai (CLAUDE.md conventions). */
export const TIME_ZONE = 'Asia/Dubai';

export function formatTime(iso: string, locale = 'en-GB'): string {
  return new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE });
}

export function formatDate(iso: string, locale = 'en-GB'): string {
  return new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', timeZone: TIME_ZONE });
}

export function formatDateTime(iso: string, locale = 'en-GB'): string {
  return `${formatDate(iso, locale)}, ${formatTime(iso, locale)}`;
}

/** "just now", "5 min ago", "3 h ago", else the Dubai date, as in the mockup. */
export function timeAgo(iso: string, now: Date = new Date(), locale = 'en-GB'): string {
  const m = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return formatDate(iso, locale);
}

/** "1 Dec 2026": a calendar day with the year (leases, move-in dates). */
export function formatDay(iso: string, locale = 'en-GB'): string {
  return new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: TIME_ZONE });
}
