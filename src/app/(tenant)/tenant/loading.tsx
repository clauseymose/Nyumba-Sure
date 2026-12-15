import { PropertyCardSkeletonGrid } from "@/components/ui/skeletons/PropertyCardSkeleton";

export default function TenantLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="h-6 w-48 bg-gray-200 dark:bg-gray-800 rounded animate-pulse mb-6" />
      <PropertyCardSkeletonGrid count={6} />
    </div>
  );
}