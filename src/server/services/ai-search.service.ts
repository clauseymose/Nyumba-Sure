import { ParsedSearchIntent } from "@/features/ai-search/types/ai-search.types";
import { parseSearchQueryText } from "@/features/ai-search/services/nlp-parser.service";
import { findApproximateCoordinatesForCity } from "@/features/maps/services/map.service";

function normalizeLocationText(value: string): string {
  return value
    .split(",")[0]
    .replace(/[^a-zA-Z0-9\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Server-side full parse: text parsing (pure) + async location resolution.
 * Used by `/api/ai-search/parse` so the client never imports
 * Prisma-backed modules.
 */
export async function parseSearchQuery(query: string): Promise<ParsedSearchIntent> {
  const textResult = parseSearchQueryText(query);
  const { locationGuess, ...rest } = textResult;

  if (locationGuess) {
    const place = normalizeLocationText(locationGuess) || locationGuess;
    const coords = await findApproximateCoordinatesForCity(place);
    if (coords) {
      // We already have a listing in this city/estate — search a 5km radius
      // around it, which also picks up nearby estates.
      return { ...rest, latitude: coords.latitude, longitude: coords.longitude, radiusKm: 5 };
    }
    // Couldn't resolve coordinates — fall back to a city/estate/address text
    // filter rather than silently dropping the location entirely.
    return { ...rest, city: place };
  }

  if (rest.searchTerm) {
    // If the free-text term is itself an exact city/estate in our listings,
    // prefer a radius search around it.
    const coords = await findApproximateCoordinatesForCity(rest.searchTerm);
    if (coords) {
      return { ...rest, latitude: coords.latitude, longitude: coords.longitude, radiusKm: 5 };
    }
    // Otherwise keep `searchTerm` so the properties query matches it against
    // title, description, address, estate and city.
    return { ...rest, amenities: rest.amenities };
  }

  return { ...rest, amenities: rest.amenities };
}
