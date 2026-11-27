import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Skeleton } from './Card';

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  align?: 'left' | 'right';
  /** Hidden below the md breakpoint to keep tables readable on phones. */
  hideOnMobile?: boolean;
}

export function DataTable<T>({
  columns,
  rows,
  loading,
  empty,
  rowKey,
  onRowClick,
}: {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  empty?: ReactNode;
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
}) {
  if (loading) {
    return (
      <div className="space-y-3 p-5">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-11" />
        ))}
      </div>
    );
  }

  if (!rows.length) return <>{empty}</>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-ink-200/80 dark:border-white/8">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-400 whitespace-nowrap',
                  col.align === 'right' && 'text-right',
                  col.hideOnMobile && 'hidden md:table-cell',
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'border-b border-ink-100 last:border-0 dark:border-white/5',
                onRowClick && 'cursor-pointer transition hover:bg-brand-500/4 dark:hover:bg-white/4',
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-4 py-3 align-middle',
                    col.align === 'right' && 'text-right',
                    col.hideOnMobile && 'hidden md:table-cell',
                    col.className,
                  )}
                >
                  {col.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({
  page,
  pages,
  total,
  onChange,
}: {
  page: number;
  pages: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) {
    return (
      <div className="border-t border-ink-200/70 px-4 py-3 text-xs text-ink-500 dark:border-white/8 dark:text-ink-400">
        Jami: {total}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 border-t border-ink-200/70 px-4 py-3 text-xs dark:border-white/8">
      <span className="text-ink-500 dark:text-ink-400">
        {page} / {pages} · jami {total}
      </span>
      <div className="flex gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="rounded-lg border border-ink-200 px-3 py-1.5 font-medium transition hover:bg-ink-50 disabled:opacity-40 dark:border-white/10 dark:hover:bg-white/8"
        >
          Oldingi
        </button>
        <button
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          className="rounded-lg border border-ink-200 px-3 py-1.5 font-medium transition hover:bg-ink-50 disabled:opacity-40 dark:border-white/10 dark:hover:bg-white/8"
        >
          Keyingi
        </button>
      </div>
    </div>
  );
}
