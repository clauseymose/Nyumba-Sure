import { prisma } from "@/lib/prisma";
import { BookingStatus } from "@prisma/client";
import { getSkipTake, buildPaginationResult, PaginationParams } from "@/lib/pagination";

export async function updateBookingStatus(bookingId: string, status: BookingStatus) {
  return prisma.booking.update({
    where: { id: bookingId },
    data:  { status, updatedAt: new Date() },
  });
}

export async function getPaginatedBookings(landlordId: string, params: PaginationParams, status?: string) {
  const where: Record<string, unknown> = { landlordId };
  if (status) where.status = status;

  const { skip, take } = getSkipTake(params);

  const [bookings, total] = await prisma.$transaction([
    prisma.booking.findMany({
      where: where as any, skip, take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true, tenantName: true, tenantPhone: true, visitDate: true,
        visitTime: true, status: true, createdAt: true,
        property: { select: { id: true, title: true } },
      },
    }),
    prisma.booking.count({ where: where as any }),
  ]);

  return buildPaginationResult(bookings, total, params);
}