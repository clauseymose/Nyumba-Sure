import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const role = session.user.role as string;
    let tickets;

    if (role === "super_admin") {
      tickets = await prisma.supportTicket.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          landlord:      { select: { id: true, fullLegalName: true, email: true, phoneNumber: true } },
          assignedAdmin: { select: { id: true, fullLegalName: true, email: true } },
          replies:       { include: { author: { select: { id: true, fullLegalName: true, role: true } } }, orderBy: { createdAt: "asc" } },
        },
      });
    } else if (role === "admin") {
      tickets = await prisma.supportTicket.findMany({
        where:   { assignedAdminId: session.user.id },
        orderBy: { createdAt: "desc" },
        include: {
          landlord:      { select: { id: true, fullLegalName: true, email: true, phoneNumber: true } },
          assignedAdmin: { select: { id: true, fullLegalName: true, email: true } },
          replies:       { include: { author: { select: { id: true, fullLegalName: true, role: true } } }, orderBy: { createdAt: "asc" } },
        },
      });
    } else if (role === "landlord") {
      tickets = await prisma.supportTicket.findMany({
        where:   { landlordId: session.user.id },
        orderBy: { createdAt: "desc" },
        include: {
          landlord:      { select: { id: true, fullLegalName: true, email: true, phoneNumber: true } },
          assignedAdmin: { select: { id: true, fullLegalName: true, email: true } },
          replies:       { include: { author: { select: { id: true, fullLegalName: true, role: true } } }, orderBy: { createdAt: "asc" } },
        },
      });
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: tickets });
  } catch (err: unknown) {
    console.error("[tickets GET]", err);
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "landlord") return NextResponse.json({ error: "Only landlords can create tickets" }, { status: 403 });

  try {
    const { subject, message, priority } = await req.json();
    if (!subject || !message) return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });

    const ticket = await prisma.supportTicket.create({
      data: {
        landlordId: session.user.id,
        subject,
        message,
        priority:   priority ?? "medium",
        status:     "open",
      },
      include: {
        landlord: { select: { id: true, fullLegalName: true, email: true, phoneNumber: true } },
        assignedAdmin: { select: { id: true, fullLegalName: true, email: true } },
        replies: true,
      },
    });

    await prisma.adminAction.create({
      data: {
        adminId:    session.user.id,
        action:     "TICKET_CREATED",
        targetType: "SupportTicket",
        targetId:   ticket.id,
        details:    subject,
      },
    });

    return NextResponse.json({ success: true, data: ticket }, { status: 201 });
  } catch (err: unknown) {
    console.error("[tickets POST]", err);
    return NextResponse.json({ error: "Failed to create ticket" }, { status: 500 });
  }
}