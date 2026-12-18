import { prisma } from "@/lib/prisma";
import { AuditAction } from "@prisma/client";
import { NextRequest } from "next/server";

interface LogAuditParams {
  action:      AuditAction;
  performedBy: string;
  targetType?: string;
  targetId?:   string;
  details?:    string;
  status?:     "success" | "failure";
  req?:        NextRequest;
}

function extractRequestMeta(req?: NextRequest) {
  if (!req) return { ipAddress: null, userAgent: null };
  return {
    ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    userAgent: req.headers.get("user-agent") ?? null,
  };
}

export async function logAudit(params: LogAuditParams): Promise<void> {
  try {
    const { ipAddress, userAgent } = extractRequestMeta(params.req);
    await prisma.auditLog.create({
      data: {
        action:      params.action,
        performedBy: params.performedBy,
        targetType:  params.targetType,
        targetId:    params.targetId,
        details:     params.details,
        status:      params.status ?? "success",
        ipAddress,
        userAgent,
      },
    });
  } catch (err) {
    // Audit logging must never crash the calling request
    console.error("[audit] Failed to log audit entry:", err);
  }
}

interface LogAdminActionParams {
  /** Free-form label stored on the admin's own activity timeline. */
  action:      string;
  /** Structured action shown on the admin Audit Logs page. */
  auditAction: AuditAction;
  performedBy: string;
  targetType:  string;
  targetId:    string;
  details?:    string;
  status?:     "success" | "failure";
  req?:        NextRequest;
}

/**
 * Records an admin operation in both places:
 *  - `AdminAction` powers the per-admin activity timeline.
 *  - `AuditLog` powers the admin-wide Audit Logs page.
 *
 * Keeping these in one helper avoids the previous bug where most admin
 * routes only wrote `AdminAction`, leaving the Audit Logs page empty.
 */
export async function logAdminAction(params: LogAdminActionParams): Promise<void> {
  try {
    const { ipAddress, userAgent } = extractRequestMeta(params.req);
    await prisma.$transaction([
      prisma.adminAction.create({
        data: {
          adminId:    params.performedBy,
          action:     params.action,
          targetType: params.targetType,
          targetId:   params.targetId,
          details:    params.details,
        },
      }),
      prisma.auditLog.create({
        data: {
          action:      params.auditAction,
          performedBy: params.performedBy,
          targetType:  params.targetType,
          targetId:    params.targetId,
          details:     params.details,
          status:      params.status ?? "success",
          ipAddress,
          userAgent,
        },
      }),
    ]);
  } catch (err) {
    // Audit logging must never crash the calling request
    console.error("[audit] Failed to log admin action:", err);
  }
}

export interface AuditLogFilters {
  adminId?:    string;
  action?:     string;
  status?:     string;
  fromDate?:   Date;
  toDate?:     Date;
  page?:       number;
  limit?:      number;
}

export async function getAuditLogs(filters: AuditLogFilters) {
  const { adminId, action, status, fromDate, toDate, page = 1, limit = 20 } = filters;

  const where: Record<string, unknown> = {};
  if (adminId) where.performedBy = adminId;
  if (action)  where.action = action;
  if (status)  where.status = status;
  if (fromDate || toDate) {
    where.createdAt = {
      ...(fromDate && { gte: fromDate }),
      ...(toDate   && { lte: toDate   }),
    };
  }

  const [logs, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where:   where as any,
      orderBy: { createdAt: "desc" },
      skip:    (page - 1) * limit,
      take:    limit,
      select: {
        id: true, action: true, performedBy: true, targetType: true,
        targetId: true, details: true, ipAddress: true, userAgent: true,
        status: true, createdAt: true,
        performer: { select: { id: true, fullLegalName: true, email: true, role: true } },
      },
    }),
    prisma.auditLog.count({ where: where as any }),
  ]);

  return { logs, total, totalPages: Math.ceil(total / limit) };
}