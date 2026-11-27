'use client';

import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** One card holding a stack of expandable rows (mockup .card.acc). */
export function Accordion({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('paint-card overflow-hidden rounded-card border border-card-border shadow-card', className)}>{children}</div>;
}

export interface AccordionItemProps {
  /** Row title; also names the item's region. */
  title: string;
  /** Right of the title, before the chevron, e.g. a status pill. Part of the toggle's name. */
  trailing?: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  id?: string;
}

/** An expandable row: a full-width toggle button (aria-expanded) and the body underneath while open. */
export function AccordionItem({ title, trailing, open, onToggle, children, id }: AccordionItemProps) {
  const bodyId = useId();
  return (
    <section id={id} aria-label={title} className="scroll-mt-20 border-t border-line-2 first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
        className="flex min-h-touch w-full items-center gap-3 border-0 bg-transparent px-5 py-4 text-start transition-colors hover:bg-sunk"
      >
        <span className="min-w-0 flex-1 font-display text-panel font-heading">{title}</span>
        {trailing}
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={cn('flex-none text-muted transition-transform motion-reduce:transition-none', open && 'rotate-180')}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div id={bodyId} className="px-5 pb-5">
          {children}
        </div>
      )}
    </section>
  );
}
