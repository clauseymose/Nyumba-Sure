import { Skeleton } from "@/components/ui/Skeleton";
import { MapPin } from "lucide-react";

export function MapSkeleton() {
  return (
    <div className="relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden
      bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
      <div className="absolute inset-0 opacity-40">
        <Skeleton className="w-full h-full rounded-none" />
      </div>
      <div className="relative flex flex-col items-center gap-2 text-gray-400 dark:text-gray-500">
        <MapPin size={28} className="animate-bounce" />
        <p className="text-sm">Loading map...</p>
      </div>
    </div>
  );
}