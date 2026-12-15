import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getBookingById } from "@/server/db/queries/booking.query";
import {
  successResponse, unauthorizedResponse, notFoundResponse, forbiddenResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  try {
    const booking = await getBookingById(params.id);
    if (!booking) return notFoundResponse("Booking not found");
    if (booking.landlordId !== session.user.id) return forbiddenResponse();
    return successResponse(booking);
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}