import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createBookingSchema } from "@/features/bookings/validations/booking.schema";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message);

    const { propertyId, landlordId } = body;
    if (!propertyId || !landlordId) return errorResponse("Property and landlord IDs are required");

    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property || property.status !== "approved") return errorResponse("Property not available");
    if (property.landlordId !== landlordId) return errorResponse("Invalid landlord for this property");

    const booking = await prisma.booking.create({
      data: {
        ...parsed.data,
        tenantName:    parsed.data.tenantName.trim(),
        tenantPhone:   parsed.data.tenantPhone.trim(),
        tenantEmail:   parsed.data.tenantEmail?.trim() || null,
        message:       parsed.data.message?.trim() || null,
        propertyId,
        landlordId,
      },
    });

    return successResponse(booking, "Booking request submitted", 201);
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}
