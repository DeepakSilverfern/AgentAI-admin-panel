import type { ReactNode } from 'react';

export interface TopBarProps {
  /** Left side: the property context pill (switcher). */
  context?: ReactNode;
  /** Right-hand controls: live notice, theme, mute, account. */
  children?: ReactNode;
}

/** Sticky 68px top bar over the main column (mockup .top): blurred surface, context left, actions right. */
export function TopBar({ context, children }: TopBarProps) {
  return (
    <header className="topbar-blur sticky top-0 z-topbar flex min-h-[68px] items-center gap-4.5 border-b border-topbar-border bg-topbar px-7 py-3 bar:min-h-[58px] bar:gap-2 bar:px-3.5 bar:py-2.5">
      {context && <div className="flex min-w-0 items-center">{context}</div>}
      <div className="ms-auto flex items-center gap-2 bar:gap-1.5">{children}</div>
    </header>
  );
}
