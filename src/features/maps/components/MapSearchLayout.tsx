"use client";

import { useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map as MapIcon, List as ListIcon } from "lucide-react";
import { PropertyMap } from "./PropertyMap";
import { LocationSearchBar } from "./LocationSearchBar";
import { RadiusSelector } from "./RadiusSelector";
import { PropertyCard } from "@/features/properties/components/PropertyCard";
import { PropertyCardSkeletonGrid } from "@/components/ui/skeletons/PropertyCardSkeleton";
import { useMapSearch } from "../hooks/useMapsSearch";
import { GeocodeResult } from "../types/map.types";
import { PropertyWithLandlord } from "@/features/properties/types/property.types";
import { Building2 } from "lucide-react";

function pinToCardShape(p: { id: string; title: string; price: number; bedrooms: number; bathrooms: number; city: string; estate: string | null; image: string | null }): PropertyWithLandlord {
  return {
    id: p.id, title: p.title, price: p.price, bedrooms: p.bedrooms, bathrooms: p.bathrooms,
    area: 0, address: "", city: p.city, state: "", zipCode: "", estate: p.estate,
    amenities: [], images: p.image ? [p.image] : [], status: "approved",
    createdAt: new Date(), updatedAt: new Date(), landlordId: "",
    reviewedBy: null, reviewedAt: null, rejectionReason: null,
    description: "",
    latitude: null, longitude: null,
    landlord: { id: "", fullLegalName: null, phoneNumber: null, email: "" },
  };
}

export function MapSearchLayout() {
  const {
    center, radius, setRadius, dropPinAt,
    pins, loading,
    selectedPropertyId, selectFromMap, selectFromList,
    viewMode, setViewMode,
  } = useMapSearch();

  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // When a marker is clicked, scroll its card into view in the list
  useEffect(() => {
    if (!selectedPropertyId) return;
    const el = cardRefs.current.get(selectedPropertyId);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedPropertyId]);

  const handleLocationFound = useCallback((result: GeocodeResult) => {
    dropPinAt(result.latitude, result.longitude);
  }, [dropPinAt]);

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] min-h-[600px]">
      {/* Mobile toggle — hidden on desktop */}
      <div className="lg:hidden flex items-center gap-2 mb-3">
        <button
          onClick={() => setViewMode("map")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-medium
            ${viewMode === "map" ? "bg-blue-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}
        >
          <MapIcon size={15} /> Map
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-medium
            ${viewMode === "list" ? "bg-blue-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}
        >
          <ListIcon size={15} /> List
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 overflow-hidden">
        {/* Map column */}
        <AnimatePresence mode="wait">
          {(viewMode === "map" || viewMode === "split") && (
            <motion.div
              key="map-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`flex flex-col gap-3 ${viewMode === "split" ? "lg:w-1/2" : "w-full"} h-full`}
            >
              <LocationSearchBar onLocationFound={handleLocationFound} />
              <RadiusSelector value={radius} onChange={setRadius} />
              <div className="flex-1 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800">
                <PropertyMap
                  pins={pins}
                  center={center}
                  selectedId={selectedPropertyId}
                  onSelectPin={selectFromMap}
                  onPinDrop={dropPinAt}
                  pinDropMode
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* List column */}
        <AnimatePresence mode="wait">
          {(viewMode === "list" || viewMode === "split") && (
            <motion.div
              key="list-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`${viewMode === "split" ? "lg:w-1/2" : "w-full"} overflow-y-auto pr-1 h-full`}
            >
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                {loading ? "Searching..." : `${pins.length} properties within ${radius}km`}
              </p>

              {loading ? (
                <PropertyCardSkeletonGrid count={4} />
              ) : pins.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400 dark:text-gray-500">
                  <Building2 size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">No properties found in this area</p>
                </div>
              ) : (
                <div className={`grid gap-4 ${viewMode === "split" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"}`}>
                  {pins.map((p) => (
                    <div
                      key={p.id}
                      ref={(el) => { if (el) cardRefs.current.set(p.id, el); }}
                      onMouseEnter={() => selectFromList(p.id)}
                      onClick={() => selectFromList(p.id)}
                      className={`rounded-2xl transition-shadow cursor-pointer
                        ${selectedPropertyId === p.id ? "ring-2 ring-blue-500" : ""}`}
                    >
                      <PropertyCard property={pinToCardShape(p)} />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}