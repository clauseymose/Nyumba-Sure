"use client";

import { ReactNode } from "react";

interface Column<T> {
  key:        string;
  header:     string;
  width?:     number;
  render?:    (row: T) => ReactNode;
}

interface VirtualizedTableProps<T> {
  columns:      Column<T>[];
  data:         T[];
  keyField:     keyof T;
  rowHeight?:   number;
  height?:      number;
  emptyMessage?: string;
}

export function VirtualizedTable<T>({
  columns,
  data,
  keyField,
  rowHeight = 56,
  height    = 500,
  emptyMessage = "No data found",
}: VirtualizedTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-gray-400 dark:text-gray-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900">
      <div className="flex items-center px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
        {columns.map((col) => (
          <div
            key={col.key}
            className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate pr-4"
            style={{ width: col.width ?? `${100 / columns.length}%`, flexShrink: 0 }}
          >
            {col.header}
          </div>
        ))}
      </div>
      <div className="overflow-y-auto" style={{ maxHeight: height }}>
        {data.map((row, index) => (
          <div
            key={String(row[keyField] ?? index)}
            style={{ height: rowHeight }}
            className="flex items-center px-4 border-b border-gray-50 dark:border-gray-800
              hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          >
            {columns.map((col) => (
              <div
                key={col.key}
                className="text-sm text-gray-700 dark:text-gray-300 truncate pr-4"
                style={{ width: col.width ?? `${100 / columns.length}%`, flexShrink: 0 }}
              >
                {col.render ? col.render(row) : String((row as any)[col.key] ?? "")}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
