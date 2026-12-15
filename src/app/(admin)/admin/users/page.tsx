import { SectionHeader } from "@/components/shared/SectionHeader";
import { UserManagement } from "@/features/admin/components/UserManagement";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <SectionHeader title="User management" subtitle="Super admin: view and manage all platform users" />
      <UserManagement />
    </div>
  );
}