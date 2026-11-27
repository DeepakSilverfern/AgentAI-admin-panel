import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ListProps {
  children: ReactNode;
  /** Accessible name when the list has no visible heading nearby. */
  label?: string;
  className?: string;
}

/** Divided list used inside panels: no bullets, a hairline between rows. */
export function List({ children, label, className }: ListProps) {
  return (
    <ul aria-label={label} className={cn('m-0 list-none p-0', className)}>
      {children}
    </ul>
  );
}

const row = 'border-t border-line-2 py-[11px] text-meta first:border-t-0';

export interface ListItemProps {
  title: ReactNode;
  /** Muted second line, e.g. "Renovation · A-1204 · from Community support agent". */
  meta?: ReactNode;
  /** Right-hand slot: a button or pill. */
  trailing?: ReactNode;
  /** Normal-weight title, for lists of sentences such as a policy's rules. */
  plain?: boolean;
  /** Left-hand slot, e.g. a StatusIcon. */
  leading?: ReactNode;
}

/** Title + muted meta on the left, an action or status on the right. */
export function ListItem({ title, meta, trailing, plain, leading }: ListItemProps) {
  return (
    <li className={cn(row, 'flex items-start gap-3')}>
      {leading}
      <div className="min-w-0 flex-1">
        {plain ? <span>{title}</span> : <b className="font-strong">{title}</b>}
        {meta && <div className="text-small text-muted">{meta}</div>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </li>
  );
}

export interface FeedItemProps {
  /** Leading tag, usually an AgentPill. */
  tag: ReactNode;
  /** Pre-formatted time ("5 min ago"); the ISO value goes in dateTime. */
  time: string;
  dateTime: string;
  /** What happened. */
  children: ReactNode;
  /** Muted footer, e.g. "Source: Community Handbook v3.2". */
  meta?: ReactNode;
  /** Below the meta line, e.g. an AgentTrace with the reasoning. */
  footer?: ReactNode;
}

/** Activity feed row: tag and time, then what happened and its source. */
export function FeedItem({ tag, time, dateTime, children, meta, footer }: FeedItemProps) {
  return (
    <li className={cn(row, 'block')}>
      <div className="flex flex-wrap items-center gap-2">
        {tag}
        <time dateTime={dateTime} className="ms-auto font-mono text-[11.5px] font-medium leading-none text-muted">
          {time}
        </time>
      </div>
      <p className="mt-1.5 text-meta font-medium">{children}</p>
      {meta && <div className="mt-0.5 text-label text-muted">{meta}</div>}
      {footer && <div className="mt-1.5">{footer}</div>}
    </li>
  );
}

/** Plain bulleted sentences with primary dots (mockup .bul), e.g. a policy's rules. */
export function BulletList({ items, label, className }: { items: readonly ReactNode[]; label?: string; className?: string }) {
  return (
    <ul aria-label={label} className={cn('m-0 list-none p-0', className)}>
      {items.map((item, i) => (
        <li
          key={i}
          className="relative py-[5px] ps-4.5 before:absolute before:start-1 before:top-[13px] before:h-1.5 before:w-1.5 before:rounded-full before:bg-primary before:content-['']"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
