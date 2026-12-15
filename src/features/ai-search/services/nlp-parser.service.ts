import { ParsedSearchIntent } from "../types/ai-search.types";

const AMENITY_KEYWORDS: Record<string, string> = {
  parking:   "parking",
  garage:    "parking",
  security:  "security",
  guarded:   "security",
  gated:     "security",
  wifi:      "wifi",
  internet:  "wifi",
  gym:       "gym",
  pool:      "swimming_pool",
  swimming:  "swimming_pool",
  generator: "generator",
  water:     "water",
  borehole:  "water",
  cctv:      "cctv",
  lift:      "lift",
  elevator:  "lift",
  garden:    "garden",
  balcony:   "balcony",
  furnished: "furnished",
};

/**
 * Rule-based NLP parser, location-agnostic and safe to run on the client.
 * It no longer requires a hardcoded estate list — any place name mentioned
 * in the query becomes `locationGuess`, which the server-side
 * `parseSearchQuery` resolves to coordinates via DB-backed lookup.
 *
 * This function is synchronous; the async location resolution lives in
 * `src/server/services/ai-search.service.ts` so Prisma never enters the
 * client bundle.
 */
export function parseSearchQueryText(query: string): Omit<ParsedSearchIntent, "latitude" | "longitude" | "radiusKm"> & { locationGuess?: string } {
  const q = query.toLowerCase();
  const result: Omit<ParsedSearchIntent, "latitude" | "longitude" | "radiusKm"> & { locationGuess?: string } = {
    amenities: [], rawQuery: query, confidence: "medium",
  };

  const bedroomMatch = q.match(/(\d+)\s*[-]?\s*(bed(room)?s?|br)\b/);
  if (bedroomMatch) {
    result.bedrooms = parseInt(bedroomMatch[1], 10);
  } else {
    const wordNumbers: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };
    for (const [word, num] of Object.entries(wordNumbers)) {
      if (q.includes(`${word} bedroom`) || q.includes(`${word} bed`)) {
        result.bedrooms = num;
        break;
      }
    }
  }

  const priceMatch = q.match(/(under|below|max|less than)\s*(ksh|kes)?\s*([\d,]+)\s*(k)?/);
  if (priceMatch) {
    let value = parseInt(priceMatch[3].replace(/,/g, ""), 10);
    if (priceMatch[4] === "k") value *= 1000;
    result.maxPrice = value;
  }

  const minPriceMatch = q.match(/(above|over|more than|min)\s*(ksh|kes)?\s*([\d,]+)\s*(k)?/);
  if (minPriceMatch) {
    let value = parseInt(minPriceMatch[3].replace(/,/g, ""), 10);
    if (minPriceMatch[4] === "k") value *= 1000;
    result.minPrice = value;
  }

  // Generic "near X" location extraction — no hardcoded list. Grabs the
  // noun phrase after "near"/"in"/"around" and lets the server try to resolve it.
  const nearMatch = q.match(/\b(?:near|in|around|close to)\s+([a-z\s]+?)(?:\s+(?:with|under|above|over|below)\b|$)/);
  if (nearMatch) {
    result.locationGuess = nearMatch[1].trim();
  }

  // "near universities" is a category, not a place — leave locationGuess
  // unset in that case so the caller doesn't try to geocode the literal
  // word "universities".
  if (result.locationGuess && /universit/.test(result.locationGuess)) {
    result.locationGuess = undefined;
    result.confidence = "low";
  }

  for (const [keyword, amenityValue] of Object.entries(AMENITY_KEYWORDS)) {
    if (q.includes(keyword) && !result.amenities.includes(amenityValue)) {
      result.amenities.push(amenityValue);
    }
  }

  const matchedFields = [result.bedrooms, result.maxPrice, result.locationGuess].filter(Boolean).length;
  result.confidence = matchedFields >= 2 ? "high" : matchedFields === 1 ? "medium" : "low";

  return result;
}

export function describeIntent(intent: ParsedSearchIntent): string {
  const parts: string[] = [];
  if (intent.bedrooms) parts.push(`${intent.bedrooms} bedroom${intent.bedrooms > 1 ? "s" : ""}`);
  if (intent.latitude !== undefined) parts.push(`within ${intent.radiusKm ?? 5}km of your search location`);
  else if (intent.city || intent.estate) parts.push(`in ${intent.city ?? intent.estate}`);
  if (intent.maxPrice) parts.push(`under KSh ${intent.maxPrice.toLocaleString()}`);
  if (intent.minPrice) parts.push(`above KSh ${intent.minPrice.toLocaleString()}`);
  if (intent.amenities.length) parts.push(`with ${intent.amenities.join(", ").replace(/_/g, " ")}`);

  return parts.length > 0 ? `Searching for ${parts.join(" ")}` : "Showing all available properties";
}
