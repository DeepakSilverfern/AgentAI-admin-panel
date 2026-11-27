'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Pill } from '@/components/ui/pill';
import { NavIcon } from '../sidebar-nav/nav-icons';
import { initials } from './initials';

export interface AccountMenuProps {
  name: string;
  /** Second line, e.g. the current property. */
  detail?: string;
  /** Pill under the name, e.g. "Admin portal". */
  portalLabel?: string;
  onSignOut: () => void;
}

/** Round avatar in the top bar that opens the account menu with sign out (mockup .avatar + .umenu). */
export function AccountMenu({ name, detail, portalLabel, onSignOut }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Account: ${name}`}
        title={name}
        onClick={() => setOpen((o) => !o)}
        className="grid h-touch w-touch place-items-center rounded-full border-0 bg-transparent p-0"
      >
        <span
          aria-hidden="true"
          className="grid h-[38px] w-[38px] place-items-center rounded-full bg-primary-soft text-small font-bold tracking-[0.02em] text-primary shadow-[0_0_0_3px_var(--surface),0_0_0_4px_var(--line)] transition-shadow hover:shadow-[0_0_0_3px_var(--surface),0_0_0_5px_var(--primary)] bar:h-[34px] bar:w-[34px]"
        >
          {initials(name)}
        </span>
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute end-0 top-[calc(100%+10px)] z-toast w-[280px] rounded-card border border-float-border bg-float p-2 shadow-float"
        >
          <div className="mb-1.5 flex gap-3 border-b border-line-2 px-2.5 pb-3.5 pt-2.5">
            <span aria-hidden="true" className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full bg-primary-soft text-label font-bold text-primary">
              {initials(name)}
            </span>
            <div className="min-w-0">
              <b className="block truncate">{name}</b>
              {detail && <small className="mb-2 mt-px block truncate text-caption text-muted">{detail}</small>}
              {portalLabel && <Pill tone="info">{portalLabel}</Pill>}
            </div>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className="flex min-h-touch w-full items-center gap-2.5 rounded-btn-sm border-0 bg-transparent px-2.5 font-semibold text-danger hover:bg-danger-soft"
          >
            <NavIcon name="logout" size={16} className="rtl:-scale-x-100" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}
