import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getLandlordBookings } from "@/server/db/queries/booking.query";
import {
  successResponse, unauthorizedResponse, forbiddenResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();
  if (session.user.role !== "landlord") return forbiddenResponse();

  try {
    const bookings = await getLandlordBookings(session.user.id);
    return successResponse(bookings);
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}