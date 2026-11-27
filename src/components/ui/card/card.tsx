import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Both 16px radius, 16 x 18 padding. panel: title in a header strip with a hairline (dashboard sections). card: inline title. */
  variant?: 'card' | 'panel';
  title?: ReactNode;
  /** Muted lines under the title, e.g. a policy's source and update date. */
  subtitle?: ReactNode;
  /** Rendered on the right of the title row. */
  actions?: ReactNode;
  /** Paused / inactive look: sunk background, dashed border. */
  inactive?: boolean;
  /** Agent-prepared content: agent-coloured border. */
  highlight?: 'agent';
  as?: 'section' | 'div' | 'article';
}

/** Two-up panel grid: columns at least 380px wide (or full width on phones), 16px gap. */
export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] gap-4', className)}>{children}</div>;
}

export function Card({
  variant = 'card',
  title,
  subtitle,
  actions,
  inactive,
  highlight,
  as: Tag = 'section',
  className,
  children,
  ...rest
}: CardProps) {
  const isPanel = variant === 'panel';
  const hasHeader = Boolean(title || actions);
  const sub = subtitle && <div className="mt-0.5 text-small text-muted">{subtitle}</div>;
  return (
    <Tag
      className={cn(
        'border px-4.5 py-4 text-ink',
        inactive
          ? 'border-dashed border-line bg-sunk'
          : cn('paint-card shadow-card', highlight === 'agent' ? 'border-agent' : 'border-card-border'),
        isPanel ? 'rounded-panel' : 'rounded-card',
        className,
      )}
      {...rest}
    >
      {hasHeader && (
        // panel (mockup .panel h4 / .card-h): title row as a header strip with a hairline under it.
        // card (mockup .card h4): title row inline, status pill on the right.
        <div
          className={cn(
            'flex justify-between gap-2.5',
            isPanel ? '-mx-4.5 -mt-4 mb-3 items-center border-b border-line-2 px-4.5 pb-3 pt-3.5' : 'mb-2 items-start',
          )}
        >
          <div className="min-w-0">
            {title && <h4 className="flex items-center gap-2 text-card">{title}</h4>}
            {sub}
          </div>
          {actions && <div className="flex flex-none items-center gap-2">{actions}</div>}
        </div>
      )}
      {!hasHeader && subtitle && <div className="mb-2">{sub}</div>}
      {children}
    </Tag>
  );
}
