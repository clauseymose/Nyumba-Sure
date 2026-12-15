export interface PropertyMapPin {
  id:        string;
  title:     string;
  price:     number;
  bedrooms:  number;
  bathrooms: number;
  city:      string;
  estate:    string | null;
  image:     string | null;
  latitude:  number;
  longitude: number;
}

export interface MapBounds {
  north: number;
  south: number;
  east:  number;
  west:  number;
}

export interface RadiusSearchParams {
  latitude:  number;
  longitude: number;
  radiusKm:  number;
}

export interface GeocodeResult {
  latitude:  number;
  longitude: number;
  placeName: string;
}

// 20km removed per this round's spec — only 1/3/5/10 are required now.
// Kept as a const so RadiusSelector and validation share one source of truth.
export const RADIUS_OPTIONS = [1, 3, 5, 10] as const;
export type RadiusOption = typeof RADIUS_OPTIONS[number];

export type MapViewMode = "map" | "list" | "split";

export interface PropertyPreview extends PropertyMapPin {
  /** True when this pin/card is the currently selected one (synced selection) */
  isSelected?: boolean;
}