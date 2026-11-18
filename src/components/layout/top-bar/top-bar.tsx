import type { ReactNode } from 'react';
import { Brand } from '../brand-mark';

export interface TopBarProps {
  subtitle?: string;
  /** Right-hand controls: property switcher, theme, mute, account. */
  children?: ReactNode;
}

/** Sticky top bar. Dark theme: translucent with 14px blur (tokens). */
export function TopBar({ subtitle, children }: TopBarProps) {
  return (
    <header className="topbar-blur sticky top-0 z-topbar flex flex-wrap items-center gap-4.5 border-b border-topbar-border bg-topbar px-5 py-2.5 narrow:gap-2.5 narrow:px-3 narrow:py-2">
      <Brand subtitle={subtitle} />
      <div className="ms-auto flex flex-wrap items-center gap-2">{children}</div>
    </header>
  );
}
