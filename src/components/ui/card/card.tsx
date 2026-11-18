import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** card: 14px radius / 14px padding. panel: 16px radius / 16px padding (dashboard sections). */
  variant?: 'card' | 'panel';
  title?: ReactNode;
  /** Rendered on the right of the title row. */
  actions?: ReactNode;
  /** Paused / inactive look: sunk background, dashed border. */
  inactive?: boolean;
  /** Agent-prepared content: agent-coloured border. */
  highlight?: 'agent';
  as?: 'section' | 'div' | 'article';
}

export function Card({
  variant = 'card',
  title,
  actions,
  inactive,
  highlight,
  as: Tag = 'section',
  className,
  children,
  ...rest
}: CardProps) {
  const isPanel = variant === 'panel';
  return (
    <Tag
      className={cn(
        'border text-ink',
        inactive ? 'border-dashed border-line bg-sunk' : 'paint-card border-card-border shadow-card',
        highlight === 'agent' && 'border-agent',
        isPanel ? 'rounded-panel p-4' : 'rounded-card p-3.5',
        className,
      )}
      {...rest}
    >
      {(title || actions) && (
        <div className={cn('flex items-center justify-between gap-2', isPanel ? 'mb-2.5' : 'mb-1.5')}>
          {title && <h4 className={cn('flex items-center gap-2', isPanel ? 'text-panel' : 'text-card')}>{title}</h4>}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}
