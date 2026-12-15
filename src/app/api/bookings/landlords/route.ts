import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "landlord") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const bookings = await prisma.booking.findMany({
      where:   { landlordId: session.user.id },
      orderBy: { createdAt: "desc" },
      take:    100,
      select: {
        id: true, tenantName: true, tenantPhone: true, tenantEmail: true,
        contactMethod: true, termsAccepted: true,
        visitDate: true, visitTime: true, message: true, status: true,
        createdAt: true, updatedAt: true, propertyId: true, landlordId: true,
        property: { select: { id: true, title: true, address: true } },
      },
    });

    return NextResponse.json(
      { success: true, data: bookings },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err: unknown) {
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}
