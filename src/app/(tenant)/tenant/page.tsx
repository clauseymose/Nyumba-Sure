"use client";

import { useState } from "react";
import { PropertyCard } from "@/features/properties/components/PropertyCard";
import { PropertyFiltersBar } from "@/features/properties/components/PropertyFilters";
import { useProperties } from "@/features/properties/hooks/useProperties";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Building2 } from "lucide-react";
import { AISearchBar } from "@/features/ai-search/components/AISearchBar";
import { intentToPropertyFilters } from "@/features/ai-search/services/intent-to-filters";
import Link from "next/link";
import { Map as MapIcon } from "lucide-react";


export default function TenantSearchPage() {
  const { properties, totalPages, total, loading, error, filters, setFilters, setPage, refresh } =
    useProperties();

  if (error) return <ErrorState message={error} onRetry={refresh} />;

  function handleAISearch(
  intent: Parameters<typeof intentToPropertyFilters>[0]
) {
  setFilters(intentToPropertyFilters(intent));
}

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SectionHeader
  title="Find your next home"
  subtitle={
    loading
      ? "Searching..."
      : `${total} properties available`
  }
  className="mb-6"
/>

<Link
  href="/tenant/map"
  className="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:underline mb-4"
>
  <MapIcon size={14} />
  Try the new map search
</Link>

      <div className="mb-6">
        <AISearchBar onSearch={handleAISearch} />
      </div>

      <div className="flex gap-6 items-start">
        <div className="hidden md:block w-72 flex-shrink-0 sticky top-24">
          <PropertyFiltersBar
            filters={filters}
            onFilter={setFilters}
            onClear={() => setFilters({ city: undefined, search: undefined, bedrooms: undefined, minPrice: undefined, maxPrice: undefined })}
          />
        </div>

        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingState message="Loading properties..." />
          ) : properties.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No properties found"
              description="Try adjusting your filters or search terms"
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
                {properties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
              <Pagination
                currentPage={filters.page ?? 1}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}