import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SectionHeader }   from "@/components/shared/SectionHeader";
import { SkeletonStatCard } from "@/components/ui/Skeleton";
import { AdminStatsCards }  from "@/features/admin/components/AdminStatsCards";
import { PendingProperties } from "@/features/admin/components/PendingProperties";
import { PendingLandlords }  from "@/features/admin/components/PendingLandlords";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  const name    = session?.user?.name?.split(" ")[0] ?? "Admin";

  return (
    <div className="space-y-8">
      <SectionHeader
        title={`Admin Dashboard`}
        subtitle={`Welcome back, ${name}. Review and manage platform activity.`}
      />

      {/* Stats stream in */}
      <Suspense fallback={
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
      }>
        <AdminStatsCards />
      </Suspense>

      {/* Pending items stream in independently */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Pending properties
          </h2>
          <Suspense fallback={
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 bg-white dark:bg-gray-900 rounded-2xl
                  border border-gray-100 dark:border-gray-800 animate-pulse"
                  style={{ opacity: 1 - i * 0.2 }}
                />
              ))}
            </div>
          }>
            <PendingProperties />
          </Suspense>
        </section>

        <section>
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Pending landlords
          </h2>
          <Suspense fallback={
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 bg-white dark:bg-gray-900 rounded-2xl
                  border border-gray-100 dark:border-gray-800 animate-pulse"
                  style={{ opacity: 1 - i * 0.2 }}
                />
              ))}
            </div>
          }>
            <PendingLandlords />
          </Suspense>
        </section>
      </div>
    </div>
  );
}