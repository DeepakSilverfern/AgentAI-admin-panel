import type { ReactNode } from 'react';

/** Line icons from the redesign mockup (docs/mockup/resident-services-redesign.html, const I). */
const paths = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="8" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="1.5" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" />
      <rect x="3.5" y="14.5" width="7" height="6" rx="1.5" />
    </>
  ),
  agents: (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
    </>
  ),
  approvals: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  maintenance: <path d="M14.7 6.3a4 4 0 00-5.4 5.2L3.6 17.2a1.8 1.8 0 002.6 2.6l5.7-5.7a4 4 0 005.2-5.4l-2.5 2.5-2.3-.4-.4-2.3z" />,
  connections: <><path d="M8 3v5M16 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4" /></>,
  policies: (
    <>
      <path d="M5 4h11l3 3v13H5z" />
      <path d="M9 10h6M9 14h6" />
    </>
  ),
  properties: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.5" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
    </>
  ),
  residents: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c.8-3.5 3-5 6-5s5.2 1.5 6 5" />
      <path d="M16 6.5a3 3 0 010 5.8M18 15c1.6.6 2.6 2.2 3 5" />
    </>
  ),
  audit: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  admin: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  logout: (
    <>
      <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3" />
      <path d="M10 17l-5-5 5-5M5 12h11" />
    </>
  ),
  chevron: <path d="M9 6l6 6-6 6" />,
  building: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.5" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
    </>
  ),
  dot: <circle cx="12" cy="12" r="3.5" />,
} satisfies Record<string, ReactNode>;

export type NavIconName = keyof typeof paths;

export interface NavIconProps {
  name: NavIconName;
  /** Pixel size; the mockup uses 19 for nav items, 14–16 elsewhere. */
  size?: number;
  className?: string;
}

/** Decorative stroke icon (aria-hidden). Callers mirror directional ones (chevron) with rtl:-scale-x-100. */
export function NavIcon({ name, size = 19, className }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}
