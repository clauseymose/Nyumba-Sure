import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAuditLogs } from "@/server/services/audit.service";
import { parsePaginationParams } from "@/lib/pagination";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const sp     = req.nextUrl.searchParams;
    const { page, limit } = parsePaginationParams(sp);

    const result = await getAuditLogs({
      page, limit,
      adminId: sp.get("adminId") ?? undefined,
      action:  sp.get("action")  ?? undefined,
      status:  sp.get("status")  ?? undefined,
      fromDate: sp.get("from") ? new Date(sp.get("from")!) : undefined,
      toDate:   sp.get("to")   ? new Date(sp.get("to")!)   : undefined,
    });

    return NextResponse.json({
      success: true,
      data:    result.logs,
      pagination: { page, limit, total: result.total, totalPages: result.totalPages },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}