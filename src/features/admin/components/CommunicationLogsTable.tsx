"use client";

import { useEffect, useState, useCallback } from "react";
import { TableSkeleton } from "@/components/ui/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { formatDateShort } from "@/utils/formatDate";
import { Phone, Mail, MessageSquare } from "lucide-react";

interface CommLogRow {
  id:        string;
  method:    "TEXT" | "PHONE" | "EMAIL";
  notes:     string;
  duration:  number | null;
  loggedAt:  Date;
  admin:     { fullLegalName: string | null; email: string };
  landlord:  { fullLegalName: string | null; email: string; phoneNumber: string | null };
}

const METHOD_ICONS = { TEXT: MessageSquare, PHONE: Phone, EMAIL: Mail };

export function CommunicationLogsTable() {
  const [logs,       setLogs]       = useState<CommLogRow[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    const res  = await fetch(`/api/admin/communication-logs?page=${page}&limit=20`);
    const data = await res.json();
    setLogs(data.data ?? []);
    setTotalPages(data.pagination?.totalPages ?? 1);
    setLoading(false);
  }, [page]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <TableSkeleton rows={6} cols={5} />;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {logs.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-12">No communication logs yet</p>
        ) : logs.map((log) => {
          const Icon = METHOD_ICONS[log.method];
          return (
            <div key={log.id} className="bg-white dark:bg-gray-900 rounded-2xl border
              border-gray-100 dark:border-gray-800 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center
                justify-center flex-shrink-0 text-blue-600 dark:text-blue-400">
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {log.admin.fullLegalName ?? log.admin.email} → {log.landlord.fullLegalName ?? log.landlord.email}
                  </p>
                  <Badge label={log.method} variant="info" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{log.notes}</p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                  <span>{formatDateShort(log.loggedAt)}</span>
                  {log.duration && <span>{log.duration} min</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}