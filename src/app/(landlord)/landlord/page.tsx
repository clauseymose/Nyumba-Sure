import { Suspense } from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { SkeletonStatCard } from "@/components/ui/Skeleton";
import { LandlordStats }   from "@/features/dashboard/components/LandlordStats";
import { RecentBookings }  from "@/features/dashboard/components/RecentBookings";
import { Plus } from "lucide-react";

export default async function LandlordDashboard() {
  const session = await getServerSession(authOptions);
  const name    = session?.user?.name?.split(" ")[0] ?? "Landlord";

  return (
    <div className="space-y-6">
      {/* Header — renders instantly, no data needed */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Welcome back, {name}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Here&apos;s what&apos;s happening with your properties
          </p>
        </div>
        <Link href="/landlord/properties/create">
          <Button size="sm"><Plus size={15} /> Add property</Button>
        </Link>
      </div>

      {/* Stats — stream in independently */}
      <Suspense fallback={
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
      }>
        <LandlordStats />
      </Suspense>

      {/* Recent bookings — stream in independently */}
      <Suspense fallback={
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100
          dark:border-gray-800 p-6">
          <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" style={{ opacity: 1 - i * 0.2 }} />
            ))}
          </div>
        </div>
      }>
        <RecentBookings />
      </Suspense>
    </div>
  );
}