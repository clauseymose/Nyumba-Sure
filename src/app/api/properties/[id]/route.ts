import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPropertyById } from "@/server/db/queries/property.query";
import {
  successResponse, errorResponse, unauthorizedResponse,
  notFoundResponse, forbiddenResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const property = await getPropertyById(params.id);
    if (!property) return notFoundResponse("Property not found");
    return successResponse(property);
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  try {
    const property = await prisma.property.findUnique({ where: { id: params.id } });
    if (!property) return notFoundResponse();
    if (property.landlordId !== session.user.id) return forbiddenResponse();

    const body    = await req.json();
    const updated = await prisma.property.update({
      where: { id: params.id },
      data:  { ...body, status: "pending", updatedAt: new Date() },
    });
    return successResponse(updated, "Property updated");
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  try {
    const property = await prisma.property.findUnique({ where: { id: params.id } });
    if (!property) return notFoundResponse();
    if (property.landlordId !== session.user.id) return forbiddenResponse();

    await prisma.property.delete({ where: { id: params.id } });
    return successResponse(null, "Property deleted");
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}