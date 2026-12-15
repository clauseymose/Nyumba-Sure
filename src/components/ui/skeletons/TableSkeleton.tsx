import { Skeleton } from "@/components/ui/Skeleton";

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
}

export function TableSkeleton({ rows = 6, cols = 5 }: TableSkeletonProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
      <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 flex gap-6">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-3" style={{ width: `${60 + i * 15}px` }} />
        ))}
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-3.5 flex gap-6 items-center" style={{ opacity: 1 - i * 0.07 }}>
            {Array.from({ length: cols }).map((_, j) => (
              <Skeleton key={j} className="h-3" style={{ width: `${50 + (j % 3) * 25}px` }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}