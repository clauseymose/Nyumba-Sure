import { prisma } from "@/lib/prisma";
import { logAudit } from "./audit.service";
import { getSkipTake, buildPaginationResult, PaginationParams } from "@/lib/pagination";

export async function updateTicketStatus(
  ticketId: string,
  status: string,
  performedBy: string,
  assignedAdminId?: string
) {
  const ticket = await prisma.supportTicket.update({
    where: { id: ticketId },
    data: {
      ...(status && { status: status as any }),
      ...(assignedAdminId && { assignedAdminId }),
      updatedAt: new Date(),
    },
  });

  await logAudit({
    action:      "TICKET_UPDATED",
    performedBy,
    targetType:  "SupportTicket",
    targetId:    ticketId,
    details:     `Status changed to ${status}`,
  });

  return ticket;
}

export async function getPaginatedTickets(params: PaginationParams, filters: { landlordId?: string; assignedAdminId?: string; status?: string }) {
  const where: Record<string, unknown> = {};
  if (filters.landlordId)      where.landlordId      = filters.landlordId;
  if (filters.assignedAdminId) where.assignedAdminId = filters.assignedAdminId;
  if (filters.status)          where.status          = filters.status;

  const { skip, take } = getSkipTake(params);

  const [tickets, total] = await prisma.$transaction([
    prisma.supportTicket.findMany({
      where: where as any, skip, take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true, subject: true, status: true, priority: true, createdAt: true,
        landlord:      { select: { fullLegalName: true, email: true } },
        assignedAdmin: { select: { fullLegalName: true, email: true } },
        _count:        { select: { replies: true } },
      },
    }),
    prisma.supportTicket.count({ where: where as any }),
  ]);

  return buildPaginationResult(tickets, total, params);
}