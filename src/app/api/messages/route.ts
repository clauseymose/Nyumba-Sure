import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

const schema = z.object({
  propertyId:  z.string(),
  landlordId:  z.string(),
  senderName:  z.string().min(2),
  senderPhone: z.string().optional(),
  senderEmail: z.string().email().optional().or(z.literal("")),
  message:     z.string().min(5),
});

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message);

    const message = await prisma.message.create({
      data: {
        ...parsed.data,
        senderEmail: parsed.data.senderEmail || null,
      },
    });

    return successResponse(message, "Message sent", 201);
  } catch (err: any) {
    return serverErrorResponse(err.message);
  }
}