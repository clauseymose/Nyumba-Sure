import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logCommunication, getPaginatedCommunicationLogs } from "@/server/services/communication.service";
import { parsePaginationParams } from "@/lib/pagination";
import { z } from "zod";

const createSchema = z.object({
  landlordId: z.string(),
  ticketId:   z.string().optional(),
  method:     z.enum(["TEXT", "PHONE", "EMAIL"]),
  notes:      z.string().min(1),
  duration:   z.number().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { page, limit } = parsePaginationParams(req.nextUrl.searchParams);
    const adminId = role === "admin" ? session.user.id : undefined;

    const result = await getPaginatedCommunicationLogs({ page, limit }, adminId);
    return NextResponse.json({ success: true, data: result.data, pagination: result.pagination });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body   = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const log = await logCommunication({ ...parsed.data, adminId: session.user.id });
    return NextResponse.json({ success: true, data: log }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed to log communication" }, { status: 500 });
  }
}