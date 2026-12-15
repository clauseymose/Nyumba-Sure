import { SectionHeader } from "@/components/shared/SectionHeader";
import { PendingLandlords } from "@/features/admin/components/PendingLandlords";

export default function AdminPendingLandlordsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <SectionHeader title="Landlord verification" subtitle="Review and verify new landlord registrations" />
      <PendingLandlords />
    </div>
  );
}