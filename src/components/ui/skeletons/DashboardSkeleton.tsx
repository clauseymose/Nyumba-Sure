import { Skeleton } from "@/components/ui/Skeleton";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3 w-64" />
        </div>
        <Skeleton className="h-9 w-32 rounded-xl" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border
            border-gray-100 dark:border-gray-800 p-4">
            <Skeleton className="h-10 w-10 rounded-xl mb-3" />
            <Skeleton className="h-7 w-16 mb-1" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border
            border-gray-100 dark:border-gray-800 p-6 space-y-3">
            <Skeleton className="h-4 w-32 mb-3" />
            {Array.from({ length: 3 }).map((_, j) => (
              <Skeleton key={j} className="h-14 w-full rounded-xl" style={{ opacity: 1 - j * 0.15 }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}