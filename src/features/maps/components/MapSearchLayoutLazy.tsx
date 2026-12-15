"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/ui/skeletons/MapSkeleton";

const MapSearchLayout = dynamic(
  () => import("./MapSearchLayout").then((m) => ({ default: m.MapSearchLayout })),
  {
    loading: () => (
      <div className="h-[calc(100vh-180px)] min-h-[600px]">
        <MapSkeleton />
      </div>
    ),
    ssr: false, // Mapbox GL requires window — prevents hydration mismatch
  }
);

export function MapSearchLayoutLazy() {
  return <MapSearchLayout />;
}