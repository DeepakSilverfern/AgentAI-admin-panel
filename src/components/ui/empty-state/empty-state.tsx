import type { ReactNode } from 'react';

/** Dashed box for "Nothing waiting." style messages (mockup .empty). */
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-card border-[1.5px] border-dashed border-primary-line bg-[color-mix(in_srgb,var(--primary-soft)_45%,transparent)] px-5.5 py-7 text-center text-muted">
      {children}
    </div>
  );
}
