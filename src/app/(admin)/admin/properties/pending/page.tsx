import { SectionHeader } from "@/components/shared/SectionHeader";
import { PendingProperties } from "@/features/admin/components/PendingProperties";

export default function AdminPendingPropertiesPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <SectionHeader title="Pending property reviews" subtitle="Approve or reject submitted listings" />
      <PendingProperties />
    </div>
  );
}