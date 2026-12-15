import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { message } = await req.json();
    if (!message?.trim()) return NextResponse.json({ error: "Message is required" }, { status: 400 });

    const ticket = await prisma.supportTicket.findUnique({ where: { id: params.id } });
    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

    const role = session.user.role as string;
    const isLandlord = role === "landlord" && ticket.landlordId === session.user.id;
    const isAdmin    = role === "admin" || role === "super_admin";

    if (!isLandlord && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const reply = await prisma.ticketReply.create({
      data: {
        ticketId: params.id,
        authorId: session.user.id,
        message,
      },
      include: {
        author: { select: { id: true, fullLegalName: true, role: true } },
      },
    });

    if (ticket.status === "resolved" || ticket.status === "closed") {
      await prisma.supportTicket.update({
        where: { id: params.id },
        data:  { status: "in_progress" },
      });
    }

    return NextResponse.json({ success: true, data: reply }, { status: 201 });
  } catch (err: unknown) {
    console.error("[ticket replies POST]", err);
    return NextResponse.json({ error: "Failed to add reply" }, { status: 500 });
  }
}