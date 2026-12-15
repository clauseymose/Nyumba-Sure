import { MapPin, Bed, Bath, Square, CheckCircle2, Phone, Mail } from "lucide-react";
import { PropertyWithLandlord } from "../types/property.types";
import { formatPrice } from "@/utils/formatCurrency";
import { formatAmenity } from "../utils/property.helpers";

interface PropertyDetailsProps {
  property: PropertyWithLandlord;
}

export function PropertyDetails({ property }: PropertyDetailsProps) {
  const seenLocationParts = new Set<string>();
  const locationLabel = [property.address, property.estate, property.city, property.state]
    .map((part) => (part ?? "").trim())
    .filter((part) => {
      if (!part) return false;
      const key = part.toLowerCase();
      if (seenLocationParts.has(key)) return false;
      seenLocationParts.add(key);
      return true;
    })
    .join(", ");

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900">{property.title}</h1>
          <div className="text-right flex-shrink-0">
            <p className="text-2xl font-bold text-blue-600">{formatPrice(property.price)}</p>
            <p className="text-sm text-gray-500">per month</p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-gray-500 mt-1 text-sm">
          <MapPin size={14} />
          {locationLabel}
        </p>
      </div>

      <div className="flex gap-6 py-4 border-y border-gray-100">
        <div className="flex items-center gap-2 text-gray-700">
          <Bed size={20} className="text-blue-500" />
          <span className="font-semibold">{property.bedrooms}</span>
          <span className="text-sm text-gray-500">Bedrooms</span>
        </div>
        <div className="flex items-center gap-2 text-gray-700">
          <Bath size={20} className="text-blue-500" />
          <span className="font-semibold">{property.bathrooms}</span>
          <span className="text-sm text-gray-500">Bathrooms</span>
        </div>
        {property.area > 0 && (
          <div className="flex items-center gap-2 text-gray-700">
            <Square size={20} className="text-blue-500" />
            <span className="font-semibold">{property.area}m²</span>
            <span className="text-sm text-gray-500">Area</span>
          </div>
        )}
      </div>

      <div>
        <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
        <p className="text-gray-600 text-sm leading-relaxed">{property.description}</p>
      </div>

      {property.amenities.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Amenities</h2>
          <div className="grid grid-cols-2 gap-2">
            {property.amenities.map((a) => (
              <div key={a} className="flex items-center gap-2 text-sm text-gray-700">
                <CheckCircle2 size={15} className="text-green-500 flex-shrink-0" />
                {formatAmenity(a)}
              </div>
            ))}
          </div>
        </div>
      )}

    <div className="bg-gray-50 rounded-2xl p-4">
  <h2 className="font-semibold text-gray-900 mb-3">Listed by</h2>

  <p className="font-medium text-gray-800">
    {property.landlord.fullLegalName}
  </p>

  {property.landlord.phoneNumber && (
    <a
      href={`tel:${property.landlord.phoneNumber}`}
      className="flex items-center gap-2 text-sm text-blue-600 mt-1 hover:underline"
    >
      <Phone size={13} />
      {property.landlord.phoneNumber}
    </a>
  )}
</div>
</div>
  )}
