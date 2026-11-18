'use client';

import { useEffect, useState } from 'react';

/**
 * The id in the URL hash (/approvals#<id>, /agents#visitor), kept in step with hashchange.
 * Once `ready` (the list has loaded), scrolls that element into view. Used by links from the dashboard and
 * by voice "focus" actions.
 */
export function useHashFocus(ready: boolean): string | null {
  const [focusId, setFocusId] = useState<string | null>(null);

  useEffect(() => {
    const read = () => setFocusId(decodeURIComponent(window.location.hash.slice(1)) || null);
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  useEffect(() => {
    if (ready && focusId) document.getElementById(focusId)?.scrollIntoView?.({ block: 'start' });
  }, [ready, focusId]);

  return focusId;
}
