import { cn } from '@/lib/cn';

/** Product mark: building outline on the blue gradient tile with its glow. */
export function BrandMark() {
  return (
    <span className="paint-mark grid h-mark w-mark flex-none place-items-center rounded-control shadow-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 21V8l5-3v16M10 21V3l7 4v14M3 21h18" />
        <path d="M19.5 2.5l.6 1.3 1.4.6-1.4.6-.6 1.3-.6-1.3-1.3-.6 1.3-.6z" fill="#fff" />
      </svg>
    </span>
  );
}

export interface BrandProps {
  subtitle?: string;
  /** navy: white name and navy-mute subtitle, for the side navigation. */
  tone?: 'default' | 'navy';
  /** Classes for the name + subtitle block, e.g. hiding it in the icon rail. */
  textClassName?: string;
}

export function Brand({ subtitle, tone = 'default', textClassName }: BrandProps) {
  const navy = tone === 'navy';
  return (
    <div className="flex min-w-0 items-center gap-[11px]">
      <BrandMark />
      <div className={cn('min-w-0', textClassName)}>
        <b className={cn('block font-display text-card font-extrabold tracking-[-0.02em]', navy && 'text-navy-ink')}>Resident Services</b>
        {subtitle && (
          <small className={cn('mt-0.5 block truncate text-label', navy ? 'text-navy-mute' : 'text-muted narrow:hidden')}>{subtitle}</small>
        )}
      </div>
    </div>
  );
}
