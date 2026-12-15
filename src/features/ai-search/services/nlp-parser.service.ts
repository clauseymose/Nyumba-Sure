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

// Words that carry no location/property-name meaning on their own. Removed
// before treating leftovers as a free-text search term.
const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "with", "without", "for", "to", "of", "in",
  "on", "at", "near", "around", "close", "from", "by", "per", "as", "is",
  "are", "be", "am", "i", "me", "my", "we", "you", "it", "its", "this",
  "that", "there", "here", "please", "show", "find", "give", "search",
  "looking", "want", "need", "would", "like", "can", "could",
  "under", "below", "above", "over", "max", "maximum", "min", "minimum",
  "less", "than", "more", "most", "up", "upto", "between",
  "ksh", "kes", "kshs", "sh", "shillings",
  "bed", "beds", "bedroom", "bedrooms", "br", "bath", "baths",
  "house", "home", "houses", "homes", "apartment", "apartments",
  "property", "properties", "rent", "rental", "rentals", "available",
  "place", "somewhere", "any", "anywhere", "month", "monthly", "year",
  "yearly", "space", "room", "rooms", "for", "let",
]);

/**
 * Rule-based NLP parser, location-agnostic and safe to run on the client.
 * It no longer requires a hardcoded estate list — any place name mentioned
 * with "near/in/around" becomes `locationGuess`, and any other meaningful
 * leftover words become `searchTerm`, so free-text queries like
 * "thika road view" still filter listings instead of showing everything.
 *
 * This function is synchronous; the async location resolution lives in
 * `src/server/services/ai-search.service.ts` so Prisma never enters the
 * client bundle.
 */
export function parseSearchQueryText(
  query: string
): Omit<ParsedSearchIntent, "latitude" | "longitude" | "radiusKm"> & { locationGuess?: string } {
  const q = query.toLowerCase();
  const result: Omit<ParsedSearchIntent, "latitude" | "longitude" | "radiusKm"> & { locationGuess?: string } = {
    amenities: [], rawQuery: query, confidence: "medium",
  };

  // Working copy of the query with every recognized token removed. Whatever
  // meaningful words remain are used as a free-text search term.
  let remaining = q;
  const strip = (text: string) => {
    if (text) remaining = remaining.replace(text, " ");
  };

  const bedroomMatch = q.match(/(\d+)\s*[-]?\s*(bed(room)?s?|br)\b/);
  if (bedroomMatch) {
    result.bedrooms = parseInt(bedroomMatch[1], 10);
    strip(bedroomMatch[0]);
  } else {
    const wordNumbers: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };
    for (const [word, num] of Object.entries(wordNumbers)) {
      const wordBedMatch = q.match(new RegExp(`\\b${word}\\s*(?:-|\\s)\\s*(?:bed(?:room)?s?|br)\\b`));
      if (wordBedMatch) {
        result.bedrooms = num;
        strip(wordBedMatch[0]);
        break;
      }
    }
  }

  const priceMatch = q.match(/(under|below|max|less than)\s*(ksh|kes)?\s*([\d,]+)\s*(k)?/);
  if (priceMatch) {
    let value = parseInt(priceMatch[3].replace(/,/g, ""), 10);
    if (priceMatch[4] === "k") value *= 1000;
    result.maxPrice = value;
    strip(priceMatch[0]);
  }

  const minPriceMatch = q.match(/(above|over|more than|min)\s*(ksh|kes)?\s*([\d,]+)\s*(k)?/);
  if (minPriceMatch) {
    let value = parseInt(minPriceMatch[3].replace(/,/g, ""), 10);
    if (minPriceMatch[4] === "k") value *= 1000;
    result.minPrice = value;
    strip(minPriceMatch[0]);
  }

  // Generic "near X" location extraction — no hardcoded list. Grabs the
  // noun phrase after "near"/"in"/"around" and lets the server try to resolve it.
  const nearMatch = q.match(/\b(?:near|in|around|close to)\s+([a-z0-9\s,'-]+?)(?:\s+(?:with|under|above|over|below|max|min)\b|$)/);
  if (nearMatch) {
    result.locationGuess = nearMatch[1].trim();
    strip(nearMatch[0]);
  }

  // "near universities" is a category, not a place — leave locationGuess
  // unset in that case so the caller doesn't try to geocode the literal
  // word "universities".
  if (result.locationGuess && /universit/.test(result.locationGuess)) {
    result.locationGuess = undefined;
    result.confidence = "low";
  }

  for (const [keyword, amenityValue] of Object.entries(AMENITY_KEYWORDS)) {
    if (new RegExp(`\\b${keyword}\\b`).test(q)) {
      if (!result.amenities.includes(amenityValue)) {
        result.amenities.push(amenityValue);
      }
      remaining = remaining.replace(new RegExp(`\\b${keyword}\\b`, "g"), " ");
    }
  }

  // Anything meaningful left over (e.g. "thika road view", a property name or
  // an area without a preposition) becomes a general search term.
  const leftoverTokens = remaining
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .map((token) => token.replace(/^['-]+|['-]+$/g, "").trim())
    .filter((token) => token.length > 1 && !/^\d+$/.test(token) && !STOP_WORDS.has(token));

  if (leftoverTokens.length > 0) {
    result.searchTerm = leftoverTokens.join(" ");
  }

  const matchedFields = [
    result.bedrooms,
    result.maxPrice,
    result.minPrice,
    result.locationGuess,
    result.searchTerm,
  ].filter(Boolean).length;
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
  if (intent.searchTerm) parts.push(`matching "${intent.searchTerm}"`);

  return parts.length > 0 ? `Searching for ${parts.join(" ")}` : "Showing all available properties";
}
