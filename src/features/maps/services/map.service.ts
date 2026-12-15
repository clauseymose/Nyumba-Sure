import { prisma } from "@/lib/prisma";
import { distanceKm, boundingBoxForRadius } from "./geo.service";
import { PropertyMapPin, RadiusSearchParams } from "../types/map.types";

const MAP_PIN_SELECT = {
  id: true, title: true, price: true, bedrooms: true, bathrooms: true,
  city: true, estate: true, images: true, latitude: true, longitude: true,
} as const;

export async function getPropertiesInRadius(
  params: RadiusSearchParams
): Promise<PropertyMapPin[]> {
  const { latitude, longitude, radiusKm } = params;
  const box = boundingBoxForRadius(latitude, longitude, radiusKm);

  const candidates = await prisma.property.findMany({
    where: {
      status:    "approved",
      latitude:  { gte: box.minLat, lte: box.maxLat },
      longitude: { gte: box.minLon, lte: box.maxLon },
    },
    select: MAP_PIN_SELECT,
    take:   500,
  });

  return candidates
    .filter((p) => p.latitude !== null && p.longitude !== null)
    .filter((p) => distanceKm(latitude, longitude, p.latitude!, p.longitude!) <= radiusKm)
    .map((p) => ({
      id: p.id, title: p.title, price: p.price, bedrooms: p.bedrooms,
      bathrooms: p.bathrooms, city: p.city, estate: p.estate,
      image: p.images[0] ?? null, latitude: p.latitude!, longitude: p.longitude!,
    }));
}

export async function getPropertiesInBounds(bounds: {
  north: number; south: number; east: number; west: number;
}): Promise<PropertyMapPin[]> {
  const properties = await prisma.property.findMany({
    where: {
      status:    "approved",
      latitude:  { gte: bounds.south, lte: bounds.north },
      longitude: { gte: bounds.west,  lte: bounds.east  },
    },
    select: MAP_PIN_SELECT,
    take:   500,
  });

  return properties
    .filter((p) => p.latitude !== null && p.longitude !== null)
    .map((p) => ({
      id: p.id, title: p.title, price: p.price, bedrooms: p.bedrooms,
      bathrooms: p.bathrooms, city: p.city, estate: p.estate,
      image: p.images[0] ?? null, latitude: p.latitude!, longitude: p.longitude!,
    }));
}

export async function updatePropertyCoordinates(
  propertyId: string,
  latitude: number,
  longitude: number
) {
  return prisma.property.update({
    where: { id: propertyId },
    data:  { latitude, longitude },
    select: { id: true, latitude: true, longitude: true },
  });
}

/**
 * Global, non-Kenya-specific geocode-by-text using our DB as a fallback
 * when Mapbox isn't available (e.g. server-side AI search parsing without
 * a client token). For client-side interactive search, geocode.service.ts's
 * Mapbox call remains the primary path — this exists so server code (AI
 * search) never depends on NAIROBI_ESTATES.
 */
export async function findApproximateCoordinatesForCity(
  cityOrEstate: string
): Promise<{ latitude: number; longitude: number } | null> {
  const match = await prisma.property.findFirst({
    where: {
      status: "approved",
      OR: [
        { city:   { equals: cityOrEstate, mode: "insensitive" } },
        { estate: { equals: cityOrEstate, mode: "insensitive" } },
      ],
      latitude:  { not: null },
      longitude: { not: null },
    },
    select: { latitude: true, longitude: true },
  });

  if (!match || match.latitude === null || match.longitude === null) return null;
  return { latitude: match.latitude, longitude: match.longitude };
}