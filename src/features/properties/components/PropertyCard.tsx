"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Bed, Bath, Square, Heart } from "lucide-react";
import { PropertyWithLandlord } from "../types/property.types";
import { formatPrice } from "@/utils/formatCurrency";
import { Badge } from "@/components/ui/Badge";
import { getStatusVariant, getStatusLabel } from "../utils/property.helpers";
import { transformCloudinaryUrl } from "@/lib/cloudinary-urls";

interface PropertyCardProps {
  property:      PropertyWithLandlord;
  showStatus?:   boolean;
  linkPrefix?:   string;
}

export function PropertyCard({
  property,
  showStatus   = false,
  linkPrefix   = "/tenant",
}: PropertyCardProps) {
 const optimizedImage = transformCloudinaryUrl(
  property.images?.[0],
  {
    width: 600,
    height: 400,
  }
);

  // Tenant listings live at /tenant/property/[id], while the landlord detail
  // page lives at /landlord/properties/[id] (plural). Building the wrong path
  // here previously caused a 404 when landlords clicked one of their cards.
  const detailsHref =
    linkPrefix === "/landlord"
      ? `/landlord/properties/${property.id}`
      : `${linkPrefix}/property/${property.id}`;

  return (
    <Link
      href={detailsHref}
      className="group block bg-white rounded-2xl overflow-hidden border border-gray-100
        shadow-sm hover:shadow-md transition-all duration-200"
    >
      <div className="relative h-52 overflow-hidden">
        <Image
  src={optimizedImage}
  alt={property.title}
  fill
  className="object-cover group-hover:scale-105 transition-transform duration-300"
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
  loading="lazy"
/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute top-3 right-3">
          <span className="bg-white/95 text-gray-900 font-bold text-sm px-3 py-1.5 rounded-full shadow">
            {formatPrice(property.price)}
            <span className="font-normal text-gray-500">/mo</span>
          </span>
        </div>
        {showStatus && (
          <div className="absolute top-3 left-3">
            <Badge
              label={getStatusLabel(property.status)}
              variant={getStatusVariant(property.status)}
            />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-blue-600
          transition-colors">
          {property.title}
        </h3>
        <p className="flex items-center gap-1 text-xs text-gray-500 mt-1">
          <MapPin size={12} />
          {[property.estate, property.city]
            .map((part) => (part ?? "").trim())
            .filter((part, index, arr) => part && arr.findIndex((p) => p.toLowerCase() === part.toLowerCase()) === index)
            .join(", ")}
        </p>

        <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <Bed size={14} className="text-gray-400" />
            {property.bedrooms} bed{property.bedrooms !== 1 ? "s" : ""}
          </span>
          <span className="flex items-center gap-1">
            <Bath size={14} className="text-gray-400" />
            {property.bathrooms} bath
          </span>
          {property.area > 0 && (
            <span className="flex items-center gap-1">
              <Square size={14} className="text-gray-400" />
              {property.area}m²
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}