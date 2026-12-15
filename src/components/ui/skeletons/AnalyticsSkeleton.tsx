import { Skeleton } from "@/components/ui/Skeleton";

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border
            border-gray-100 dark:border-gray-800 p-4">
            <Skeleton className="h-9 w-9 rounded-xl mb-3" />
            <Skeleton className="h-6 w-14 mb-1" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100
        dark:border-gray-800 p-6">
        <Skeleton className="h-4 w-40 mb-6" />
        <div className="flex items-end gap-2 h-48">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton
              key={i}
              className="flex-1 rounded-t-lg rounded-b-none"
              style={{ height: `${30 + Math.sin(i) * 40 + 40}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}