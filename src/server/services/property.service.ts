import { prisma } from "@/lib/prisma";
import { logAudit } from "./audit.service";
import { sendPropertyApprovalEmail } from "./email.service";
import { getSkipTake, buildPaginationResult, PaginationParams } from "@/lib/pagination";

export async function approveProperty(propertyId: string, reviewerId: string) {
  const property = await prisma.property.update({
    where: { id: propertyId },
    data: {
      status:          "approved",
      reviewedBy:       reviewerId,
      reviewedAt:       new Date(),
      rejectionReason:  null,
    },
    include: { landlord: { select: { email: true, fullLegalName: true } } },
  });

  await logAudit({
    action:      "PROPERTY_APPROVED",
    performedBy: reviewerId,
    targetType:  "Property",
    targetId:    propertyId,
    details:     property.title,
  });

  try {
    await sendPropertyApprovalEmail(property.landlord.email, property.title);
  } catch (e) {
    console.error("[property.service] Approval email failed:", e);
  }

  return property;
}

export async function rejectProperty(propertyId: string, reviewerId: string, reason: string) {
  const property = await prisma.property.update({
    where: { id: propertyId },
    data: {
      status:          "rejected",
      reviewedBy:       reviewerId,
      reviewedAt:       new Date(),
      rejectionReason:  reason,
    },
  });

  await logAudit({
    action:      "PROPERTY_REJECTED",
    performedBy: reviewerId,
    targetType:  "Property",
    targetId:    propertyId,
    details:     reason,
  });

  return property;
}

export async function getPaginatedProperties(params: PaginationParams, status?: string) {
  const where = status ? { status: status as any } : {};
  const { skip, take } = getSkipTake(params);

  const [properties, total] = await prisma.$transaction([
    prisma.property.findMany({
      where, skip, take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true, title: true, price: true, bedrooms: true, city: true,
        status: true, images: true, createdAt: true,
        landlord: { select: { fullLegalName: true, email: true } },
      },
    }),
    prisma.property.count({ where }),
  ]);

  return buildPaginationResult(properties, total, params);
}