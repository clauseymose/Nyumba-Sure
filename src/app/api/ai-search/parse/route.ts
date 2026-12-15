import { NextRequest, NextResponse } from "next/server";
import { parseSearchQuery } from "@/server/services/ai-search.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const query = typeof body?.query === "string" ? body.query.trim() : "";

    if (!query) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 });
    }
    if (query.length > 300) {
      return NextResponse.json({ error: "Search query is too long" }, { status: 400 });
    }

    const intent = await parseSearchQuery(query);
    return NextResponse.json(
      { success: true, data: intent },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    console.error("[ai-search] parse failed:", err);
    return NextResponse.json({ error: "Could not process search query" }, { status: 500 });
  }
}
