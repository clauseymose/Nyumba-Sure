import { GeocodeResult } from "../types/map.types";

const MAPBOX_GEOCODE_URL = "https://api.mapbox.com/geocoding/v5/mapbox.places";

export interface ReverseGeocodeDetails {
  address:  string;
  estate:   string;
  city:     string;
  state:    string;
  zipCode:  string;
  placeName: string;
}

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

/**
 * Reverse geocoding: turn a picked map pin into human-readable location
 * details (street, estate/neighbourhood, city, county and postal code).
 * Used to auto-fill the property form when a landlord picks a pin.
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<ReverseGeocodeDetails | null> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) return null;

  const params = new URLSearchParams({
    access_token: token,
    limit: "1",
    country: "KE",
    language: "en",
    // Prefer actual places/neighbourhoods over postcode centroids — Mapbox's
    // default reverse response in Kenya is often just a postcode label.
    types: "address,poi,neighborhood,locality,place,region",
  });

  const url = `${MAPBOX_GEOCODE_URL}/${longitude},${latitude}.json?${params.toString()}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    const feature = data.features?.[0];
    if (!feature) return null;

    const placeTypes: string[] = feature.place_type ?? [];
    const context: any[] = feature.context ?? [];

    const findContext = (type: string): any | undefined => {
      const fromContext = context.find(
        (c) => typeof c?.id === "string" && c.id.startsWith(`${type}.`)
      );
      if (fromContext) return fromContext;
      if (placeTypes.includes(type)) return feature;
      return undefined;
    };

    const street = (() => {
      if (placeTypes.includes("address") && feature.address && feature.text) {
        return `${feature.address} ${feature.text}`;
      }
      if (placeTypes.includes("address") || placeTypes.includes("poi")) {
        return feature.text || feature.place_name || "";
      }
      const streetFeature = context.find((c) => c.id?.startsWith("address."));
      return streetFeature?.text || feature.text || feature.place_name || "";
    })();

    const estate =
      findContext("neighborhood")?.text ??
      findContext("locality")?.text ??
      findContext("district")?.text ??
      "";

    const city =
      findContext("place")?.text ??
      findContext("locality")?.text ??
      findContext("district")?.text ??
      "";

    const resolvedCity = city || "Nairobi";

    const state =
      findContext("region")?.text ??
      (city ? `${resolvedCity} County` : "Nairobi County");

    const zipCode = findContext("postcode")?.text ?? "";

    return {
      address:   street || feature.place_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
      estate:    estate || "",
      city:      resolvedCity,
      state:     state || "Nairobi County",
      zipCode:   zipCode || "",
      placeName: feature.place_name || "",
    };
  } catch {
    return null;
  }
}
