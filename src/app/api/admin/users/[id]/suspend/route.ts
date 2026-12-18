import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/server/services/audit.service";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const target = await prisma.user.findUnique({ where: { id: params.id } });
    if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (target.role === "super_admin") {
      return NextResponse.json({ error: "Cannot suspend a super admin" }, { status: 403 });
    }

    const updated = await prisma.user.update({
      where: { id: params.id },
      data:  { isActive: !target.isActive },
    });

    await logAdminAction({
      action:      updated.isActive ? "USER_REACTIVATED" : "USER_SUSPENDED",
      auditAction: "USER_DISABLED",
      performedBy: session.user.id,
      targetType:  "User",
      targetId:    params.id,
      details:     updated.isActive
        ? `Reactivated ${target.email}`
        : `Suspended ${target.email}`,
      req,
    });

    return NextResponse.json({
      success:  true,
      isActive: updated.isActive,
      message:  updated.isActive ? "User reactivated" : "User suspended",
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}