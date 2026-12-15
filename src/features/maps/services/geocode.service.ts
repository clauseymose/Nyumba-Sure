import { GeocodeResult } from "../types/map.types";

const MAPBOX_GEOCODE_URL = "https://api.mapbox.com/geocoding/v5/mapbox.places";

/**
 * Forward geocoding: turn a text address into coordinates.
 * Requires NEXT_PUBLIC_MAPBOX_TOKEN to be set.
 */
export async function geocodeAddress(query: string): Promise<GeocodeResult | null> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) {
    console.warn("[geocode] NEXT_PUBLIC_MAPBOX_TOKEN is not set — geocoding disabled");
    return null;
  }

  const url = `${MAPBOX_GEOCODE_URL}/${encodeURIComponent(query)}.json?access_token=${token}&limit=1&country=KE`;

  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature) return null;

  const [longitude, latitude] = feature.center;
  return { latitude, longitude, placeName: feature.place_name };
}