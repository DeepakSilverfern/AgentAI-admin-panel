import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface FormSectionProps {
  title: ReactNode;
  /** Muted line under the title, e.g. how to write the field. */
  hint?: ReactNode;
  /** agent: something an agent flagged for a person to resolve (soft agent-coloured box). */
  tone?: 'agent';
  children: ReactNode;
  className?: string;
}

/** A titled group inside a long form ("Rules residents are told", "Parameters agents use in decisions"). */
export function FormSection({ title, hint, tone, children, className }: FormSectionProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={cn('mt-4', tone === 'agent' && 'rounded-card bg-agent-soft px-3.5 py-3', className)}
    >
      <h5 id={id} className={cn('text-label font-semibold', tone === 'agent' ? 'text-agent-ink' : 'text-ink')}>
        {title}
      </h5>
      {hint && <p className="mb-1.5 mt-0.5 text-caption text-muted">{hint}</p>}
      <div className={cn(!hint && 'mt-1.5')}>{children}</div>
    </section>
  );
}
