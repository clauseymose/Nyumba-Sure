import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  successResponse, unauthorizedResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function PATCH(_: NextRequest, { params }: { params: { threadId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  try {
    await prisma.message.update({
      where: { id: params.threadId },
      data:  { read: true },
    });
    return successResponse(null, "Marked as read");
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}