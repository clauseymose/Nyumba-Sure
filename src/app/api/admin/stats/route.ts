import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const [
      totalProperties,
      pendingProperties,
      approvedProperties,
      totalLandlords,
      pendingLandlords,
      totalBookings,
      openTickets,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: "pending"  } }),
      prisma.property.count({ where: { status: "approved" } }),
      prisma.user.count({ where: { role: "landlord" } }),
      prisma.user.count({ where: { role: "landlord", verificationStatus: "pending" } }),
      prisma.booking.count(),
      prisma.supportTicket.count({ where: { status: "open" } }),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          totalProperties, pendingProperties, approvedProperties,
          totalLandlords, pendingLandlords, totalBookings, openTickets,
        },
      },
      {
        headers: {
          // Cache admin stats for 60s — they don't need real-time
          "Cache-Control": "private, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}