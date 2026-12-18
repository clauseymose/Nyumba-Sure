import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/server/services/audit.service";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { status, assignedAdminId } = await req.json();

    const ticket = await prisma.supportTicket.update({
      where: { id: params.id },
      data: {
        ...(status          && { status }),
        ...(assignedAdminId && { assignedAdminId }),
        updatedAt: new Date(),
      },
    });

    await logAdminAction({
      action:      `TICKET_${status?.toUpperCase() ?? "UPDATED"}`,
      auditAction: "TICKET_UPDATED",
      performedBy: session.user.id,
      targetType:  "SupportTicket",
      targetId:    params.id,
      details:     status ? `Status changed to ${status}` : "Ticket updated",
      req,
    });

    return NextResponse.json({ success: true, data: ticket });
  } catch (err: unknown) {
    console.error("[tickets PATCH]", err);
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
  }
}