import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";
import { logAdminAction } from "./audit.service";
import { getSkipTake, buildPaginationResult, PaginationParams } from "@/lib/pagination";

export interface CreateAdminInput {
  email:         string;
  fullLegalName: string;
  password:      string;
  phoneNumber?:  string;
}

export async function createAdmin(input: CreateAdminInput, createdBy: string) {
  const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (existing) throw new Error("Email already in use");

  const passwordHash = await hashPassword(input.password);
  const admin = await prisma.user.create({
    data: {
      email:              input.email.toLowerCase(),
      passwordHash,
      role:               "admin",
      fullLegalName:      input.fullLegalName,
      phoneNumber:        input.phoneNumber ?? null,
      verificationStatus: "verified",
      emailVerified:      true,
      isActive:           true,
    },
    select: { id: true, email: true, fullLegalName: true, role: true, isActive: true, createdAt: true },
  });

  await logAdminAction({
    action:      "ADMIN_CREATED",
    auditAction: "ADMIN_CREATED",
    performedBy: createdBy,
    targetType:  "User",
    targetId:    admin.id,
    details:     `Created admin ${admin.email}`,
  });

  return admin;
}

export async function suspendOrReactivateUser(targetId: string, performedBy: string) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new Error("User not found");
  if (target.role === "super_admin") throw new Error("Cannot modify a super admin");

  const updated = await prisma.user.update({
    where: { id: targetId },
    data:  { isActive: !target.isActive },
  });

  await logAdminAction({
    action:      "USER_DISABLED",
    auditAction: "USER_DISABLED",
    performedBy,
    targetType:  "User",
    targetId,
    details:     updated.isActive ? `Reactivated ${target.email}` : `Suspended ${target.email}`,
  });

  return updated;
}

export async function resetUserPassword(targetId: string, newPassword: string, performedBy: string) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new Error("User not found");
  if (target.role === "super_admin") throw new Error("Cannot reset a super admin's password");

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: targetId }, data: { passwordHash } });

  await logAdminAction({
    action:      "PASSWORD_RESET",
    auditAction: "PASSWORD_RESET",
    performedBy,
    targetType:  "User",
    targetId,
    details:     `Password reset for ${target.email}`,
  });
}

export async function changeUserRole(targetId: string, newRole: "tenant" | "landlord" | "admin", performedBy: string) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new Error("User not found");
  if (target.role === "super_admin") throw new Error("Cannot change a super admin's role");

  const updated = await prisma.user.update({
    where: { id: targetId },
    data:  { role: newRole },
  });

  await logAdminAction({
    action:      "ROLE_CHANGED",
    auditAction: "ROLE_CHANGED",
    performedBy,
    targetType:  "User",
    targetId,
    details:     `Role changed from ${target.role} to ${newRole}`,
  });

  return updated;
}

export async function getPaginatedAdmins(params: PaginationParams, search?: string) {
  const where: Record<string, unknown> = { role: "admin" };
  if (search) {
    where.OR = [
      { email:         { contains: search, mode: "insensitive" } },
      { fullLegalName: { contains: search, mode: "insensitive" } },
    ];
  }

  const { skip, take } = getSkipTake(params);

  const [admins, total] = await prisma.$transaction([
    prisma.user.findMany({
      where:   where as any,
      orderBy: { createdAt: "desc" },
      skip, take,
      select: {
        id: true, email: true, fullLegalName: true, phoneNumber: true,
        isActive: true, emailVerified: true, createdAt: true, role: true,
      },
    }),
    prisma.user.count({ where: where as any }),
  ]);

  return buildPaginationResult(admins, total, params);
}