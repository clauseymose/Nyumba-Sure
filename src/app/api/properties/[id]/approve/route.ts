import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { approveProperty } from "@/server/actions/property.actions";
import { logAdminAction } from "@/server/services/audit.service";
import {
  successResponse, unauthorizedResponse, forbiddenResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") return forbiddenResponse();

  try {
    const property = await approveProperty(params.id, session.user.id);

    await logAdminAction({
      action:      "PROPERTY_APPROVED",
      auditAction: "PROPERTY_APPROVED",
      performedBy: session.user.id,
      targetType:  "Property",
      targetId:    property.id,
      details:     property.title,
      req,
    });

    return successResponse(property, "Property approved");
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}
