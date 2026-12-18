"use client";

import { useEffect, useState, useCallback } from "react";
import { TableSkeleton } from "@/components/ui/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { formatDateShort } from "@/utils/formatDate";

interface AuditLogRow {
  id:          string;
  action:      string;
  details:     string | null;
  ipAddress:   string | null;
  status:      string;
  createdAt:   Date;
  performer:   { fullLegalName: string | null; email: string; role: string };
}

interface AuditLogFilters {
  action?: string;
  status?: string;
}

export function AuditLogTable() {
  const [logs,       setLogs]       = useState<AuditLogRow[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters,    setFilters]    = useState<AuditLogFilters>({});

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (filters.action) params.set("action", filters.action);
    if (filters.status) params.set("status", filters.status);

    const res  = await fetch(`/api/admin/audit-logs?${params}`);
    const data = await res.json();
    setLogs(data.data ?? []);
    setTotalPages(data.pagination?.totalPages ?? 1);
    setLoading(false);
  }, [page, filters]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <select
          value={filters.action ?? ""}
          onChange={(e) => { setFilters((f) => ({ ...f, action: e.target.value || undefined })); setPage(1); }}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2
            bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
        >
          <option value="">All actions</option>
          {["LOGIN", "LOGOUT", "PROPERTY_APPROVED", "PROPERTY_REJECTED", "USER_CREATED",
            "USER_UPDATED", "USER_DELETED", "USER_DISABLED", "LANDLORD_VERIFIED",
            "LANDLORD_REJECTED", "ADMIN_CREATED", "TICKET_UPDATED", "ROLE_CHANGED",
            "PASSWORD_RESET", "EXPORT_REPORT"].map((a) => (
            <option key={a} value={a}>{a.replace(/_/g, " ")}</option>
          ))}
        </select>
        <select
          value={filters.status ?? ""}
          onChange={(e) => { setFilters((f) => ({ ...f, status: e.target.value || undefined })); setPage(1); }}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2
            bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
        >
          <option value="">All statuses</option>
          <option value="success">Success</option>
          <option value="failure">Failure</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={8} cols={5} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                {["Action", "Performed by", "Details", "IP", "Status", "When"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold
                    text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-50 dark:divide-gray-800">
              {logs.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">No logs found</td></tr>
              ) : logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <td className="px-4 py-3 text-sm text-gray-800 dark:text-gray-200">{log.action.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{log.performer.fullLegalName ?? log.performer.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate">{log.details ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-gray-400 dark:text-gray-500">{log.ipAddress ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge label={log.status} variant={log.status === "success" ? "success" : "danger"} />
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 dark:text-gray-500">{formatDateShort(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}