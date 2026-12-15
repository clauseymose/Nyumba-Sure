import { prisma } from "@/lib/prisma";
import { CommunicationMethod } from "@prisma/client";
import { getSkipTake, buildPaginationResult, PaginationParams } from "@/lib/pagination";

export interface LogCommunicationInput {
  adminId:    string;
  landlordId: string;
  ticketId?:  string;
  method:     CommunicationMethod;
  notes:      string;
  duration?:  number;
}

export async function logCommunication(input: LogCommunicationInput) {
  return prisma.communicationLog.create({
    data: {
      adminId:    input.adminId,
      landlordId: input.landlordId,
      ticketId:   input.ticketId,
      method:     input.method,
      notes:      input.notes,
      duration:   input.duration,
    },
  });
}

export async function getPaginatedCommunicationLogs(params: PaginationParams, adminId?: string) {
  const where = adminId ? { adminId } : {};
  const { skip, take } = getSkipTake(params);

  const [logs, total] = await prisma.$transaction([
    prisma.communicationLog.findMany({
      where,
      orderBy: { loggedAt: "desc" },
      skip, take,
      select: {
        id: true, method: true, notes: true, duration: true, loggedAt: true,
        admin:    { select: { id: true, fullLegalName: true, email: true } },
        landlord: { select: { id: true, fullLegalName: true, email: true, phoneNumber: true } },
      },
    }),
    prisma.communicationLog.count({ where }),
  ]);

  return buildPaginationResult(logs, total, params);
}