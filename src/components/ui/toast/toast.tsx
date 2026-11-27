'use client';

import { useEffect } from 'react';

export interface ToastProps {
  /** Message to show; null renders nothing (the live region stays mounted). */
  message: string | null;
  /** Called after `duration` ms. */
  onDismiss: () => void;
  duration?: number;
}

/** Short confirmation at the bottom centre. Keep it mounted so screen readers hear each message. */
export function Toast({ message, onDismiss, duration = 2600 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDismiss, duration);
    return () => clearTimeout(t);
  }, [message, duration, onDismiss]);

  return (
    <div aria-live="polite" role="status">
      {message && (
        <div className="fixed bottom-6 left-1/2 z-toast -translate-x-1/2 rounded-inner bg-toast px-4.5 py-[11px] text-ui font-semibold text-toast-ink shadow-float bar:bottom-[calc(90px+env(safe-area-inset-bottom,0px))]">
          {message}
        </div>
      )}
    </div>
  );
}
