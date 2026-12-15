import { PropertyMapPin, RadiusSearchParams, MapBounds } from "../types/map.types";

/**
 * Client-side fetch helpers. These call our own Next.js API routes
 * (which do the actual Prisma/geo work — see map.service.ts), and add
 * request cancellation so rapid pans/radius changes don't race each other.
 */

export async function fetchPropertiesByRadius(
  params: RadiusSearchParams,
  signal?: AbortSignal
): Promise<PropertyMapPin[]> {
  const qs = new URLSearchParams({
    lat:    String(params.latitude),
    lng:    String(params.longitude),
    radius: String(params.radiusKm),
  });

  const res = await fetch(`/api/maps/radius-search?${qs.toString()}`, { signal });
  if (!res.ok) throw new Error("Radius search failed");
  const data = await res.json();
  return data.data ?? [];
}

export async function fetchPropertiesByBounds(
  bounds: MapBounds,
  signal?: AbortSignal
): Promise<PropertyMapPin[]> {
  const qs = new URLSearchParams({
    north: String(bounds.north),
    south: String(bounds.south),
    east:  String(bounds.east),
    west:  String(bounds.west),
  });

  const res = await fetch(`/api/maps/bounds-search?${qs.toString()}`, { signal });
  if (!res.ok) throw new Error("Bounds search failed");
  const data = await res.json();
  return data.data ?? [];
}

/**
 * Decides which search strategy to use. Radius search is used whenever
 * the user has explicitly dropped a pin / chosen a radius; otherwise we
 * fall back to whatever is currently in the map viewport.
 */
export function shouldUseRadiusSearch(
  radiusCenter: { lat: number; lng: number } | null
): boolean {
  return radiusCenter !== null;
}