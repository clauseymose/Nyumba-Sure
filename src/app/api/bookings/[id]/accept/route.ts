import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateBookingStatus } from "@/server/actions/booking.actions";
import { BookingStatus } from "@prisma/client";
import {
  successResponse, unauthorizedResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function PATCH(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  try {
    const booking = await updateBookingStatus(params.id, BookingStatus.confirmed);
    return successResponse(booking, "Booking confirmed");
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}