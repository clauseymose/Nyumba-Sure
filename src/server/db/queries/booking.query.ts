import { prisma } from "@/lib/prisma";

export async function getLandlordBookings(landlordId: string) {
  return prisma.booking.findMany({
    where:   { landlordId },
    orderBy: { createdAt: "desc" },
    include: {
      property: { select: { id: true, title: true, address: true } },
    },
  });
}

export async function getBookingById(id: string) {
  return prisma.booking.findUnique({
    where:   { id },
    include: {
      property: true,
      landlord: { select: { id: true, fullLegalName: true, email: true } },
    },
  });
}