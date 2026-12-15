"use server";

import { prisma } from "@/lib/prisma";
import { PropertyStatus } from "@prisma/client";

export async function approveProperty(propertyId: string, reviewerId: string) {
  return prisma.property.update({
    where: { id: propertyId },
    data: {
      status:     PropertyStatus.approved,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
      rejectionReason: null,
    },
  });
}

export async function rejectProperty(
  propertyId: string,
  reviewerId: string,
  reason: string
) {
  return prisma.property.update({
    where: { id: propertyId },
    data: {
      status:          PropertyStatus.rejected,
      reviewedBy:      reviewerId,
      reviewedAt:      new Date(),
      rejectionReason: reason,
    },
  });
}