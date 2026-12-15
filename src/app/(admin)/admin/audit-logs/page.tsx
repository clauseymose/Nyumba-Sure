import { Suspense } from "react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { TableSkeleton } from "@/components/ui/skeletons/TableSkeleton";
import { AuditLogTable } from "@/features/admin/components/AuditLogTable";

export default function AuditLogsPage() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Audit logs" subtitle="Complete record of all administrative actions" />
      <Suspense fallback={<TableSkeleton rows={10} cols={6} />}>
        <AuditLogTable />
      </Suspense>
    </div>
  );
}