import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary";
import {
  successResponse, unauthorizedResponse, forbiddenResponse, serverErrorResponse,
} from "@/lib/api-response";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorizedResponse();

  try {
    const property = await prisma.property.findUnique({ where: { id: params.id } });
    if (!property || property.landlordId !== session.user.id) return forbiddenResponse();

    const formData = await req.formData();
    const file     = formData.get("file") as File;
    if (!file) return serverErrorResponse("No file provided");

    const bytes  = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;
    const url    = await uploadImage(base64);

    const updated = await prisma.property.update({
      where: { id: params.id },
      data:  { images: { push: url } },
    });

    return successResponse({ url, images: updated.images });
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}