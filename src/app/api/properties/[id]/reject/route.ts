import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rejectProperty } from "@/server/actions/property.actions";
import {
  successResponse, unauthorizedResponse, forbiddenResponse, errorResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") return forbiddenResponse();

  try {
    const { reason } = await req.json();
    if (!reason?.trim()) return errorResponse("Rejection reason is required");

    const property = await rejectProperty(params.id, session.user.id, reason);
    return successResponse(property, "Property rejected");
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}