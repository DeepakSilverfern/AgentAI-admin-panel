import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface TextLinkProps {
  href: string;
  children: ReactNode;
  /** Opens in a new tab with a plain <a> (files, other origins). Otherwise a client-side Next link. */
  newTab?: boolean;
  /** Read by screen readers in place of the visible text, e.g. "Open unit A-1204". */
  'aria-label'?: string;
  className?: string;
}

const classes = 'font-semibold text-primary underline-offset-2 hover:underline';

/** Inline link in tables and lists. */
export function TextLink({ href, children, newTab, className, ...rest }: TextLinkProps) {
  if (newTab)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cn(classes, className)} {...rest}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={cn(classes, className)} {...rest}>
      {children}
    </Link>
  );
}
