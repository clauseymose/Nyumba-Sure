import { prisma } from "@/lib/prisma";
import { UserRole, VerificationStatus } from "@prisma/client";

export async function getPendingLandlords() {
  return prisma.user.findMany({
    where: {
      role:               UserRole.landlord,
      verificationStatus: VerificationStatus.pending,
    },
    include: { landlordProfile: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getAllAdmins() {
  return prisma.user.findMany({
    where: {
      role: { in: [UserRole.admin, UserRole.super_admin] },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where:   { id },
    include: { landlordProfile: true },
  });
}