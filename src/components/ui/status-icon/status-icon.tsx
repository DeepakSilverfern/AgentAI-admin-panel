import { cn } from '@/lib/cn';

export type StatusIconTone = 'blocked' | 'done';

export interface StatusIconProps {
  tone: StatusIconTone;
  /** Read by screen readers instead of the glyph, e.g. "At risk". */
  label: string;
}

const tones: Record<StatusIconTone, { glyph: string; className: string }> = {
  blocked: { glyph: '!', className: 'bg-danger text-white' },
  done: { glyph: '✓', className: 'bg-success text-white' },
};

/** 20px round status mark (mockup stIcon), used as a list row's leading icon. */
export function StatusIcon({ tone, label }: StatusIconProps) {
  const t = tones[tone];
  return (
    <span role="img" aria-label={label} className={cn('mt-px grid h-5 w-5 flex-none place-items-center rounded-full text-label font-bold', t.className)}>
      <span aria-hidden="true">{t.glyph}</span>
    </span>
  );
}
