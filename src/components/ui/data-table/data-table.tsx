import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Extra classes on each <td>, e.g. "whitespace-nowrap text-small". */
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Accessible table name (visually hidden). */
  caption: string;
  /** Shown in a single full-width row when there are no rows. */
  empty?: ReactNode;
  className?: string;
}

/** Table in a card (mockup .tablewrap): mono uppercase headers on sunk, hairline rows, sunk row hover. */
export function DataTable<T>({ columns, rows, rowKey, caption, empty = 'Nothing to show.', className }: DataTableProps<T>) {
  return (
    <div className={cn('paint-card overflow-x-auto rounded-card border border-card-border shadow-card', className)}>
      <table className="w-full border-collapse text-meta">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className="whitespace-nowrap border-b border-line bg-sunk px-3.5 py-[13px] text-start font-mono text-[11px] font-medium uppercase leading-[1.3] tracking-[0.06em] text-muted"
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3.5 py-3 text-center text-muted">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="[&:hover>td]:bg-sunk [&:last-child>td]:border-b-0">
                {columns.map((c) => (
                  <td key={c.key} className={cn('border-b border-line-2 px-3.5 py-3 align-top transition-colors', c.className)}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
