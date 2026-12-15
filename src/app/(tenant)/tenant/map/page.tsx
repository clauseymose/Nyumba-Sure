import { MapSearchLayoutLazy } from "@/features/maps/components/MapSearchLayoutLazy";

export const metadata = { title: "Search on map" };

export default function TenantMapPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <MapSearchLayoutLazy />
    </div>
  );
}