'use client';

import { useCallback, useDeferredValue, useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Toast } from '@/components/ui/toast';
import { cleanFilters, useAuditExport, useAuditLog, type AuditFilters as Filters } from '../hooks/use-audit-log';
import { AuditFilters } from './audit-filters';
import { AuditTable } from './audit-table';

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** "Downloaded 120 rows." / "Downloaded the newest 10,000 rows. Narrow the filters for the rest." */
export function exportMessage(rows: number | null, truncated: boolean): string {
  if (rows === null) return 'Downloaded the audit log.';
  if (truncated) return `Downloaded the newest ${rows.toLocaleString('en-GB')} rows. Narrow the filters for the rest.`;
  return `Downloaded ${rows.toLocaleString('en-GB')} row${rows === 1 ? '' : 's'}.`;
}

/**
 * Audit log (mockup aAudit): every agent and staff action, newest first, filtered by agent, user,
 * Dubai date range and entity reference. Pages load by keyset cursor; CSV export uses the same filters.
 */
export function AuditView() {
  const [filters, setFilters] = useState<Filters>({});
  // Typing in User or Entity shouldn't fire a request per keystroke.
  const deferred = useDeferredValue(filters);
  const log = useAuditLog(deferred);
  const exporter = useAuditExport();
  const [toast, setToast] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const entries = log.data?.pages.flatMap((p) => p.items) ?? [];
  const filtered = Object.keys(cleanFilters(deferred)).length > 0;

  const onExport = () =>
    exporter.mutate(deferred, {
      onSuccess: ({ blob, filename, rows, truncated }) => {
        download(blob, filename);
        setToast(exportMessage(rows, truncated));
      },
      onError: (err) => setToast(err.message),
    });

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Every agent and staff action, with who, when, the source used, and the outcome."
        actions={
          <Button onClick={onExport} disabled={exporter.isPending} aria-busy={exporter.isPending || undefined}>
            Export CSV
          </Button>
        }
      />
      <AuditFilters value={filters} onChange={setFilters} />
      {log.isError && !log.data ? (
        <EmptyState>{log.error.message}</EmptyState>
      ) : !log.data ? (
        <Skeleton className="h-40 w-full" label="Loading the audit log" />
      ) : (
        <>
          {log.isError && <EmptyState>{log.error.message}</EmptyState>}
          <AuditTable entries={entries} empty={filtered ? 'No actions match these filters.' : 'No actions yet.'} />
          <div className="mt-3 flex items-center justify-center">
            {log.hasNextPage ? (
              <Button onClick={() => void log.fetchNextPage()} disabled={log.isFetchingNextPage} aria-busy={log.isFetchingNextPage || undefined}>
                Load older
              </Button>
            ) : (
              entries.length > 0 && <p className="text-small text-muted">That’s everything{filtered ? ' for these filters' : ''}.</p>
            )}
          </div>
        </>
      )}
      <Toast message={toast} onDismiss={dismissToast} />
    </>
  );
}
