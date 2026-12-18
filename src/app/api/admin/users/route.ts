import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";
import { logAdminAction } from "@/server/services/audit.service";
import { z } from "zod";

const createAdminSchema = z.object({
  email:         z.string().email("Valid email required"),
  fullLegalName: z.string().min(2, "Name required"),
  password:      z.string().min(8, "Password must be at least 8 characters"),
  phoneNumber:   z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role as string;
  if (role !== "super_admin" && role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("role");

    const users = await prisma.user.findMany({
      where: filter ? { role: filter as any } : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true, email: true, fullLegalName: true,
        role: true, verificationStatus: true,
        isActive: true, emailVerified: true,
        createdAt: true, phoneNumber: true,
      },
    });
    return NextResponse.json({ success: true, data: users });
  } catch (err: unknown) {
    console.error("[admin/users GET]", err);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Only super admins can create admins" }, { status: 403 });
  }

  try {
    const body   = await req.json();
    const parsed = createAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { email, fullLegalName, password, phoneNumber } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const admin = await prisma.user.create({
      data: {
        email:              email.toLowerCase(),
        passwordHash,
        role:               "admin",
        fullLegalName,
        phoneNumber:        phoneNumber ?? null,
        verificationStatus: "verified",
        emailVerified:      true,
        isActive:           true,
      },
      select: {
        id: true, email: true, fullLegalName: true,
        role: true, isActive: true, createdAt: true,
      },
    });

    await logAdminAction({
      action:      "ADMIN_CREATED",
      auditAction: "ADMIN_CREATED",
      performedBy: session.user.id,
      targetType:  "User",
      targetId:    admin.id,
      details:     `Created admin: ${email}`,
      req,
    });

    return NextResponse.json({ success: true, data: admin, message: "Admin created" }, { status: 201 });
  } catch (err: unknown) {
    console.error("[admin/users POST]", err);
    return NextResponse.json({ error: "Failed to create admin" }, { status: 500 });
  }
}