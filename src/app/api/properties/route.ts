import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPropertySchema } from "@/features/properties/validations/property.schema";
import { getApprovedProperties } from "@/server/db/queries/property.query";

export async function GET(req: NextRequest) {
  try {
    const sp           = req.nextUrl.searchParams;
    const landlordOnly = sp.get("landlord") === "me";

    if (landlordOnly) {
      const session = await getServerSession(authOptions);
      if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

      const properties = await prisma.property.findMany({
        where:   { landlordId: session.user.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true, title: true, price: true, bedrooms: true,
          bathrooms: true, area: true, city: true, estate: true,
          state: true, address: true, zipCode: true,
          images: true, status: true, createdAt: true,
          amenities: true, description: true, landlordId: true,
          rejectionReason: true, reviewedAt: true, reviewedBy: true, updatedAt: true,
          latitude: true, longitude: true,
          landlord: { select: { id: true, fullLegalName: true, phoneNumber: true, email: true } },
          _count:   { select: { bookings: true, messages: true } },
        },
      });

      return NextResponse.json(
        { success: true, data: properties },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const filters = {
      city:      sp.get("city")      ?? undefined,
      search:    sp.get("search")    ?? undefined,
      bedrooms:  sp.get("bedrooms")  ? Number(sp.get("bedrooms"))  : undefined,
      amenities: sp.get("amenities")
        ? sp.get("amenities")!.split(",").map((a) => a.trim()).filter(Boolean)
        : undefined,
      minPrice:  sp.get("minPrice")  ? Number(sp.get("minPrice"))  : undefined,
      maxPrice:  sp.get("maxPrice")  ? Number(sp.get("maxPrice"))  : undefined,
      page:      sp.get("page")      ? Number(sp.get("page"))      : 1,
      limit:     sp.get("limit")     ? Number(sp.get("limit"))     : 12,

      // New: optional geo params, fully backward compatible
      latitude:  sp.get("latitude")  ? Number(sp.get("latitude"))  : undefined,
      longitude: sp.get("longitude") ? Number(sp.get("longitude")) : undefined,
      radiusKm:  sp.get("radiusKm")  ? Number(sp.get("radiusKm"))  : undefined,
      north:     sp.get("north")     ? Number(sp.get("north"))     : undefined,
      south:     sp.get("south")     ? Number(sp.get("south"))     : undefined,
      east:      sp.get("east")      ? Number(sp.get("east"))      : undefined,
      west:      sp.get("west")      ? Number(sp.get("west"))      : undefined,
    };

    const { properties, total, totalPages } = await getApprovedProperties(filters);

    return NextResponse.json(
      {
        success: true,
        data: properties,
        pagination: { page: filters.page, limit: filters.limit, total, totalPages },
      },
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "landlord") {
    return NextResponse.json({ error: "Only landlords can list properties" }, { status: 403 });
  }
  if (session.user.verificationStatus !== "verified") {
    return NextResponse.json({ error: "Your account must be verified first" }, { status: 403 });
  }

  try {
    const body   = await req.json();
    const parsed = createPropertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const property = await prisma.property.create({
      data: {
        ...parsed.data,
        area:       parsed.data.area ?? 0,
        zipCode:    parsed.data.zipCode ?? "",
        estate:     parsed.data.estate || null,
        landlordId: session.user.id,
        status:     "pending",
      },
      select: { id: true, title: true, status: true, createdAt: true },
    });

    return NextResponse.json(
      { success: true, data: property, message: "Property submitted for review" },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}