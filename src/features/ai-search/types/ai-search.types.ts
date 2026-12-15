export interface ParsedSearchIntent {
  bedrooms?:   number;
  maxPrice?:   number;
  minPrice?:   number;
  city?:       string;
  estate?:     string;
  amenities:   string[];
  rawQuery:    string;
  confidence:  "high" | "medium" | "low";

  // New: populated when the parser (or future LLM) can resolve a location
  // to coordinates instead of (or in addition to) a city/estate string.
  latitude?:   number;
  longitude?:  number;
  radiusKm?:   number;
}