import { ParsedSearchIntent } from "../types/ai-search.types";
import { PropertyFilters } from "@/types/api.types";

const DEFAULT_AI_RADIUS_KM = 5;

/**
 * Converts a parsed AI search intent into PropertyFilters.
 *
 * Priority:
 *  1. If lat/lng were resolved (geocoded), use radius search — works
 *     anywhere in the world.
 *  2. Otherwise fall back to the city/estate string filter so estates not
 *     yet geocoded still work.
 */
export function intentToPropertyFilters(intent: ParsedSearchIntent): PropertyFilters {
  const base: PropertyFilters = {
    bedrooms:  intent.bedrooms,
    minPrice:  intent.minPrice,
    maxPrice:  intent.maxPrice,
    search:    intent.searchTerm,
    amenities: intent.amenities.length > 0 ? intent.amenities : undefined,
    page:      1,
    limit:     12,
  };

  if (intent.latitude !== undefined && intent.longitude !== undefined) {
    return {
      ...base,
      latitude:  intent.latitude,
      longitude: intent.longitude,
      radiusKm:  intent.radiusKm ?? DEFAULT_AI_RADIUS_KM,
    };
  }

  return {
    ...base,
    city: intent.estate ?? intent.city,
  };
}
