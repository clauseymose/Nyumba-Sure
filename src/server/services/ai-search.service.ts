import { ParsedSearchIntent } from "@/features/ai-search/types/ai-search.types";
import { parseSearchQueryText } from "@/features/ai-search/services/nlp-parser.service";
import { findApproximateCoordinatesForCity } from "@/features/maps/services/map.service";

/**
 * Server-side full parse: text parsing (pure) + async DB-backed location
 * resolution. Used by `/api/ai-search/parse` so the client never imports
 * Prisma-backed modules.
 */
export async function parseSearchQuery(query: string): Promise<ParsedSearchIntent> {
  const textResult = parseSearchQueryText(query);
  const { locationGuess, ...rest } = textResult;

  if (!locationGuess) {
    return { ...rest, amenities: rest.amenities };
  }

  const coords = await findApproximateCoordinatesForCity(locationGuess);
  if (!coords) {
    // Couldn't resolve coordinates — fall back to a city/estate text filter
    // rather than silently dropping the location entirely.
    return { ...rest, city: locationGuess };
  }

  return { ...rest, latitude: coords.latitude, longitude: coords.longitude, radiusKm: 5 };
}
