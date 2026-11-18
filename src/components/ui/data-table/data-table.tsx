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
                className="whitespace-nowrap border-b border-line px-3 py-2.5 text-start font-semibold text-muted"
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-2.5 text-center text-muted">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="[&:last-child>td]:border-b-0">
                {columns.map((c) => (
                  <td key={c.key} className={cn('border-b border-line px-3 py-2.5 align-top', c.className)}>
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
