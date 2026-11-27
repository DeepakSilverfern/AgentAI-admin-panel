import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Pill } from '../pill';

export interface KpiProps {
  value: ReactNode;
  label: string;
  /** Danger colour for the number and accent bar (urgent, SLA risk). The backend decides when; the UI only shows it. */
  alert?: boolean;
  /** Marks a demo figure with the dashed "Sample" pill. */
  sample?: boolean;
}

/** KPI tile (mockup .kpi): label on top, 38/800 number, 3px accent bar on the bottom edge. */
export function Kpi({ value, label, alert, sample }: KpiProps) {
  return (
    <div
      className={cn(
        'paint-card relative flex flex-col overflow-hidden rounded-card border border-card-border px-4.5 pb-4.5 pt-4 shadow-card',
        "after:absolute after:inset-x-4.5 after:bottom-0 after:h-[3px] after:rounded-t-seg after:content-['']",
        alert ? 'after:bg-danger' : 'after:bg-kpi-accent',
      )}
    >
      <div className={cn('mt-auto font-display text-kpi font-extrabold bar:text-[30px]', alert ? 'text-danger' : 'kpi-number')}>{value}</div>
      <div className={cn('order-first mb-2.5 min-h-[3em] text-meta font-medium text-muted', sample && 'pe-16')}>{label}</div>
      {sample && (
        <span className="absolute end-3.5 top-3.5">
          <Pill tone="sample">Sample</Pill>
        </span>
      )}
    </div>
  );
}

/**
 * KPI row, 14px gap, two columns on phones. Default: auto-fit with a 180px minimum.
 * columns={5}: fixed row of five (three up to 1100px), mockup .kpis.k5.
 * columns={6}: one row of six once each tile keeps the mockup's 180px minimum (`kpi6`), otherwise 3 x 2.
 */
export function KpiGrid({ children, columns }: { children: ReactNode; columns?: 5 | 6 }) {
  return (
    <div
      className={cn(
        'mb-4.5 grid gap-3.5 bar:grid-cols-2 bar:gap-2.5',
        columns === 5 && 'grid-cols-5 rail:grid-cols-3',
        columns === 6 && 'grid-cols-3 kpi6:grid-cols-6',
        !columns && 'grid-cols-[repeat(auto-fit,minmax(180px,1fr))]',
      )}
    >
      {children}
    </div>
  );
}
