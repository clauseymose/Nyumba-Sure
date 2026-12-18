import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";
import { logAdminAction } from "@/server/services/audit.service";
import { z } from "zod";

const updateSchema = z.object({
  fullLegalName: z.string().min(2).optional(),
  phoneNumber:   z.string().optional(),
  isActive:      z.boolean().optional(),
  password:      z.string().min(8).optional(),
});

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: params.id },
      select: {
        id: true, email: true, fullLegalName: true,
        role: true, isActive: true, emailVerified: true,
        verificationStatus: true, createdAt: true, phoneNumber: true,
        adminActions: {
          orderBy: { performedAt: "desc" },
          take:    50,
          select: {
            id: true, action: true, targetType: true,
            targetId: true, details: true, performedAt: true,
          },
        },
        assignedTickets: {
          select: {
            id: true, subject: true, status: true, createdAt: true,
            landlord: { select: { fullLegalName: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
          take:    20,
        },
      },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: user });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const target = await prisma.user.findUnique({ where: { id: params.id } });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (target.role === "super_admin") {
      return NextResponse.json({ error: "Cannot modify a super admin" }, { status: 403 });
    }

    const body   = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { password, ...rest } = parsed.data;
    const updateData: Record<string, unknown> = { ...rest };
    if (password) updateData.passwordHash = await hashPassword(password);

    const updated = await prisma.user.update({
      where: { id: params.id },
      data:  updateData,
      select: { id: true, email: true, fullLegalName: true, isActive: true, role: true },
    });

    const updatedFields = [
      ...Object.keys(rest),
      ...(password ? ["password"] : []),
    ];
    await logAdminAction({
      action:      "USER_UPDATED",
      auditAction: "USER_UPDATED",
      performedBy: session.user.id,
      targetType:  "User",
      targetId:    params.id,
      details:     `Updated ${target.email}: ${updatedFields.join(", ") || "profile"}`,
      req,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const target = await prisma.user.findUnique({ where: { id: params.id } });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (target.role === "super_admin") {
      return NextResponse.json({ error: "Cannot delete a super admin" }, { status: 403 });
    }

    await prisma.user.delete({ where: { id: params.id } });

    await logAdminAction({
      action:      "USER_DELETED",
      auditAction: "USER_DELETED",
      performedBy: session.user.id,
      targetType:  "User",
      targetId:    params.id,
      details:     `Deleted ${target.role}: ${target.email}`,
      req,
    });

    return NextResponse.json({ success: true, message: "Admin deleted" });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}