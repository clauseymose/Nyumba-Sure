"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PropertyCard } from "@/features/properties/components/PropertyCard";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { getLandlordProperties } from "@/server/db/queries/property.query";
import { Building2, Plus } from "lucide-react";

export default function LandlordPropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    fetch("/api/properties?landlord=me")
      .then((r) => r.json())
      .then((d) => setProperties(d.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My properties"
        subtitle={`${properties.length} listing${properties.length !== 1 ? "s" : ""}`}
        action={
          <Link href="/landlord/properties/create">
            <Button size="sm"><Plus size={15} /> Add property</Button>
          </Link>
        }
      />

      {loading ? (
        <LoadingState />
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No properties yet"
          description="Add your first property to start receiving inquiries"
          action={
            <Link href="/landlord/properties/create">
              <Button>Add your first property</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {properties.map((p) => (
            <PropertyCard
              key={p.id}
              property={p}
              showStatus
              linkPrefix="/landlord"
            />
          ))}
        </div>
      )}
    </div>
  );
}