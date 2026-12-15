import { NextRequest, NextResponse } from "next/server";
import { getPropertiesInRadius } from "@/features/maps/services/map.service";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const latRaw = sp.get("lat");
    const lngRaw = sp.get("lng");

    if (latRaw === null || lngRaw === null) {
      return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
    }

    const lat = Number(latRaw);
    const lng = Number(lngRaw);
    if (
      !Number.isFinite(lat) || !Number.isFinite(lng) ||
      Math.abs(lat) > 90 || Math.abs(lng) > 180
    ) {
      return NextResponse.json({ error: "Invalid lat/lng coordinates" }, { status: 400 });
    }

    const radiusRaw = sp.get("radius");
    const radius = radiusRaw === null ? 5 : Number(radiusRaw);
    if (!Number.isFinite(radius) || radius <= 0 || radius > 500) {
      return NextResponse.json({ error: "radius must be between 1 and 500 km" }, { status: 400 });
    }

    const pins = await getPropertiesInRadius({ latitude: lat, longitude: lng, radiusKm: radius });

    return NextResponse.json(
      { success: true, data: pins },
      { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=40" } }
    );
  } catch (err: unknown) {
    console.error("[maps/radius-search] failed:", err);
    return NextResponse.json({ error: "Radius search failed" }, { status: 500 });
  }
}
