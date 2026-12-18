import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";
import { logAdminAction } from "@/server/services/audit.service";
import { z } from "zod";

const schema = z.object({ password: z.string().min(8) });

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body   = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });

    const target = await prisma.user.findUnique({ where: { id: params.id } });
    if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (target.role === "super_admin") return NextResponse.json({ error: "Cannot reset super admin password" }, { status: 403 });

    await prisma.user.update({
      where: { id: params.id },
      data:  { passwordHash: await hashPassword(parsed.data.password) },
    });

    await logAdminAction({
      action:      "PASSWORD_RESET",
      auditAction: "PASSWORD_RESET",
      performedBy: session.user.id,
      targetType:  "User",
      targetId:    params.id,
      details:     `Password reset for ${target.email}`,
      req,
    });

    return NextResponse.json({ success: true, message: "Password reset successfully" });
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}