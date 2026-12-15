"use server";

import { prisma } from "@/lib/prisma";
import { BookingStatus } from "@prisma/client";

export async function updateBookingStatus(bookingId: string, status: BookingStatus) {
  return prisma.booking.update({
    where: { id: bookingId },
    data:  { status, updatedAt: new Date() },
  });
}