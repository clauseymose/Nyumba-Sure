import { prisma } from "@/lib/prisma";
import { PropertyFilters } from "@/types/api.types";
import { distanceKm, boundingBoxForRadius } from "@/features/maps/services/geo.service";

const PROPERTY_PUBLIC_SELECT = {
  id: true, title: true, description: true, price: true,
  bedrooms: true, bathrooms: true, area: true,
  address: true, city: true, state: true, zipCode: true, estate: true,
  amenities: true, images: true, status: true,
  createdAt: true, updatedAt: true,
  landlordId: true, reviewedBy: true, reviewedAt: true, rejectionReason: true,
  latitude: true, longitude: true,
  landlord: {
    select: { id: true, fullLegalName: true, phoneNumber: true, email: true },
  },
  _count: { select: { bookings: true } },
} as const;

export async function getApprovedProperties(filters: PropertyFilters) {
  const {
    city, minPrice, maxPrice, bedrooms, amenities, search,
    page = 1, limit = 12,
    latitude, longitude, radiusKm,
    north, south, east, west,
  } = filters;

  const where: Record<string, unknown> = { status: "approved" };

  // Non-geo filters — unchanged behavior, fully backward compatible
  if (bedrooms) where.bedrooms = Number(bedrooms);
  if (amenities && amenities.length > 0) where.amenities = { hasEvery: amenities };

  const andClauses: Record<string, unknown>[] = [];
  if (city) {
    // Match the city, the estate/neighbourhood name, or the street address.
    andClauses.push({
      OR: [
        { city:    { contains: city, mode: "insensitive" } },
        { estate:  { contains: city, mode: "insensitive" } },
        { address: { contains: city, mode: "insensitive" } },
      ],
    });
  }
  if (search) {
    // Tokenized search: every word must match at least one field. This lets
    // free-text queries like "thika road view" match across fields (e.g. a
    // title with "view" and an address with "thika road") instead of only
    // matching the exact contiguous phrase in a single column.
    const terms = search
      .trim()
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);

    for (const term of terms) {
      andClauses.push({
        OR: [
          { title:       { contains: term, mode: "insensitive" } },
          { description: { contains: term, mode: "insensitive" } },
          { address:     { contains: term, mode: "insensitive" } },
          { estate:      { contains: term, mode: "insensitive" } },
          { city:        { contains: term, mode: "insensitive" } },
        ],
      });
    }
  }
  if (andClauses.length > 0) where.AND = andClauses;

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {
      ...(minPrice !== undefined && { gte: Number(minPrice) }),
      ...(maxPrice !== undefined && { lte: Number(maxPrice) }),
    };
  }

  // ── Geospatial filtering ──
  // Radius search takes priority over bounds search if both are somehow present.
  const hasRadiusSearch = latitude !== undefined && longitude !== undefined && radiusKm !== undefined;
  const hasBoundsSearch  = !hasRadiusSearch && [north, south, east, west].every((v) => v !== undefined);

  if (hasRadiusSearch) {
    const box = boundingBoxForRadius(latitude!, longitude!, radiusKm!);
    where.latitude  = { gte: box.minLat, lte: box.maxLat };
    where.longitude = { gte: box.minLon, lte: box.maxLon };
  } else if (hasBoundsSearch) {
    where.latitude  = { gte: south!, lte: north! };
    where.longitude = { gte: west!,  lte: east!  };
  }

  const skip = (page - 1) * limit;

  // For non-geo queries, the DB does pagination directly (fast, indexed).
  // For radius queries, the bounding box already narrows the candidate set
  // to a small indexed range, then we apply exact Haversine + paginate in
  // app code — this avoids loading the entire table while still returning
  // a true circular radius rather than a square bounding box.
  if (hasRadiusSearch) {
    const candidates = await prisma.property.findMany({
      where:   where as any,
      orderBy: { createdAt: "desc" },
      select:  PROPERTY_PUBLIC_SELECT,
      take:    500, // hard ceiling within the bounding box — same pattern as map.service.ts
    });

    const withinRadius = candidates.filter(
      (p) => p.latitude !== null && p.longitude !== null &&
        distanceKm(latitude!, longitude!, p.latitude, p.longitude) <= radiusKm!
    );

    const total = withinRadius.length;
    const paged = withinRadius.slice(skip, skip + limit);

    return { properties: paged, total, totalPages: Math.ceil(total / limit) };
  }

  // Standard path: bounds search or plain filters — single indexed query + count, in a transaction
  const [properties, total] = await prisma.$transaction([
    prisma.property.findMany({
      where:   where as any,
      skip,
      take:    limit,
      orderBy: { createdAt: "desc" },
      select:  PROPERTY_PUBLIC_SELECT,
    }),
    prisma.property.count({ where: where as any }),
  ]);

  return { properties, total, totalPages: Math.ceil(total / limit) };
}

export async function getPropertyById(id: string) {
  return prisma.property.findUnique({
    where:  { id },
    select: PROPERTY_PUBLIC_SELECT,
  });
}

export async function getLandlordProperties(landlordId: string) {
  return prisma.property.findMany({
    where:   { landlordId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, price: true, bedrooms: true, bathrooms: true,
      area: true, city: true, estate: true, images: true, status: true,
      createdAt: true, rejectionReason: true, landlordId: true,
      latitude: true, longitude: true,
      _count: { select: { bookings: true, messages: true } },
    },
  });
}

export async function getPendingProperties() {
  return prisma.property.findMany({
    where:   { status: "pending" },
    orderBy: { createdAt: "asc" },
    select: {
      id: true, title: true, price: true, bedrooms: true, bathrooms: true,
      city: true, estate: true, address: true, images: true,
      createdAt: true, landlordId: true,
      landlord: { select: { id: true, fullLegalName: true, email: true } },
    },
  });
}