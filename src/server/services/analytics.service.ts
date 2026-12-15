import { prisma } from "@/lib/prisma";
import { withCache, CACHE_KEYS } from "@/lib/cache";

export async function getLandlordAnalytics(landlordId: string) {
  return withCache(`analytics:landlord:${landlordId}`, 60, async () => {
    const [properties, bookings, approvedCount, monthlyBookings] = await Promise.all([
      prisma.property.findMany({ where: { landlordId }, select: { id: true, status: true } }),
      prisma.booking.findMany({  where: { landlordId }, select: { id: true, status: true, createdAt: true } }),
      prisma.property.count({   where: { landlordId, status: "approved" } }),
      prisma.booking.groupBy({
        by:     ["status"],
        where:  { landlordId },
        _count: true,
      }),
    ]);

    return {
      totalProperties:  properties.length,
      approvedProperties: approvedCount,
      totalBookings:     bookings.length,
      bookingsByStatus:  monthlyBookings,
    };
  });
}

export async function getAdminAnalytics() {
  return withCache(CACHE_KEYS.adminStats, 60, async () => {
    const [
      totalProperties, pendingProperties, totalUsers, totalBookings, openTickets,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: "pending" } }),
      prisma.user.count(),
      prisma.booking.count(),
      prisma.supportTicket.count({ where: { status: "open" } }),
    ]);

    return { totalProperties, pendingProperties, totalUsers, totalBookings, openTickets };
  });
}