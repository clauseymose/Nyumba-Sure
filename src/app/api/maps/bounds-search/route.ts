import { NextRequest, NextResponse } from "next/server";
import { getPropertiesInBounds } from "@/features/maps/services/map.service";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const raw = {
      north: sp.get("north"),
      south: sp.get("south"),
      east:  sp.get("east"),
      west:  sp.get("west"),
    };

    if (Object.values(raw).some((v) => v === null)) {
      return NextResponse.json(
        { error: "north, south, east, west are required" },
        { status: 400 }
      );
    }

    const north = Number(raw.north);
    const south = Number(raw.south);
    const east  = Number(raw.east);
    const west  = Number(raw.west);

    if (
      [north, south, east, west].some((v) => !Number.isFinite(v)) ||
      Math.abs(north) > 90 || Math.abs(south) > 90 ||
      Math.abs(east) > 180 || Math.abs(west) > 180
    ) {
      return NextResponse.json({ error: "Invalid map bounds" }, { status: 400 });
    }
    if (south >= north || west >= east) {
      return NextResponse.json({ error: "Invalid map bounds ordering" }, { status: 400 });
    }

    const pins = await getPropertiesInBounds({ north, south, east, west });

    return NextResponse.json(
      { success: true, data: pins },
      { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=40" } }
    );
  } catch (err: unknown) {
    console.error("[maps/bounds-search] failed:", err);
    return NextResponse.json({ error: "Bounds search failed" }, { status: 500 });
  }
}
