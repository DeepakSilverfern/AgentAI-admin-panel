import { cn } from '@/lib/cn';

export type StatusIconTone = 'blocked' | 'done';

export interface StatusIconProps {
  tone: StatusIconTone;
  /** Read by screen readers instead of the glyph, e.g. "At risk". */
  label: string;
}

const tones: Record<StatusIconTone, { glyph: string; className: string }> = {
  blocked: { glyph: '!', className: 'bg-danger-soft text-danger' },
  done: { glyph: '✓', className: 'bg-success-soft text-success' },
};

/** 26px round status mark (mockup .st), used as a list row's leading icon. */
export function StatusIcon({ tone, label }: StatusIconProps) {
  const t = tones[tone];
  return (
    <span role="img" aria-label={label} className={cn('-mt-0.5 grid h-6.5 w-6.5 flex-none place-items-center rounded-full text-caption font-extrabold', t.className)}>
      <span aria-hidden="true">{t.glyph}</span>
    </span>
  );
}
