import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { VerificationStatus } from "@prisma/client";
import {
  successResponse, errorResponse, unauthorizedResponse, forbiddenResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  const role = session.user.role as string;
  if (role !== "admin" && role !== "super_admin") return forbiddenResponse();

  try {
    const { landlordId, action } = await req.json();
    if (!landlordId || !["verify", "reject"].includes(action)) {
      return errorResponse("Invalid request");
    }

    const updated = await prisma.user.update({
      where: { id: landlordId },
      data: {
        verificationStatus: action === "verify"
          ? VerificationStatus.verified
          : VerificationStatus.rejected,
        ...(action === "verify" && {
          landlordProfile: {
            update: {
              verifiedAt: new Date(),
              verifiedBy: session.user.id,
            },
          },
        }),
      },
    });

    return successResponse(
      { id: updated.id },
      action === "verify" ? "Landlord verified" : "Landlord rejected"
    );
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}