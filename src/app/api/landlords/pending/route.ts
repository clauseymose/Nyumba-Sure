import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPendingLandlords } from "@/server/db/queries/user.query";
import {
  successResponse, unauthorizedResponse, forbiddenResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") return forbiddenResponse();

  try {
    const landlords = await getPendingLandlords();
    return successResponse(landlords);
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}