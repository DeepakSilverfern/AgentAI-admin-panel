import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Pill } from '../pill';

export interface KpiProps {
  value: ReactNode;
  label: string;
  /** Danger colour for the number (urgent, SLA risk). The backend decides when; the UI only shows it. */
  alert?: boolean;
  /** Marks a demo figure with the dashed "Sample" pill. */
  sample?: boolean;
}

export function Kpi({ value, label, alert, sample }: KpiProps) {
  return (
    <div className="paint-card rounded-card border border-card-border p-3.5 shadow-card">
      <div className={cn('font-display text-kpi font-brand', alert ? 'text-danger' : 'kpi-number')}>{value}</div>
      <div className="mt-1.5 text-small text-muted">
        {label}
        {sample && (
          <>
            {' '}
            <Pill tone="sample">Sample</Pill>
          </>
        )}
      </div>
    </div>
  );
}

/** Responsive KPI row: auto-fit, 170px minimum, 12px gap. */
export function KpiGrid({ children }: { children: ReactNode }) {
  return <div className="mb-4.5 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">{children}</div>;
}
