"use client";

import { useEffect, useState } from "react";
import { fetchAllUsers } from "../services/admin.service";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateShort } from "@/utils/formatDate";
import { useToast } from "@/hooks/useToast";
import { useSession } from "next-auth/react";

interface AdminUser {
  id:                 string;
  email:              string;
  fullLegalName:      string | null;
  role:               string;
  verificationStatus: string;
  isActive:           boolean;
  createdAt:          Date;
}

const ROLE_VARIANTS: Record<string, "danger" | "info" | "success" | "default"> = {
  super_admin: "danger",
  admin:       "info",
  landlord:    "success",
  tenant:      "default",
};

export function UserManagement() {
  const { data: session } = useSession();
  const [users,   setUsers]   = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const isSuperAdmin = session?.user?.role === "super_admin";

  async function load() {
    setLoading(true);
    fetchAllUsers()
      .then((d) => setUsers(d.data ?? []))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function toggleSuspend(user: AdminUser) {
    try {
      const res  = await fetch(`/api/admin/users/${user.id}/suspend`, { method: "PATCH" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(data.message);
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  if (loading) return <div className="text-sm text-gray-400 py-8 text-center">Loading...</div>;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {["Name", "Email", "Role", "Status", "Active", "Joined", isSuperAdmin ? "Actions" : ""].map((h) =>
              h ? (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {h}
                </th>
              ) : null
            )}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {users.length === 0 ? (
            <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">No users found</td></tr>
          ) : (
            users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-sm text-gray-700">{u.fullLegalName ?? "—"}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{u.email}</td>
                <td className="px-4 py-3 text-sm">
                  <Badge label={u.role.replace("_", " ")} variant={ROLE_VARIANTS[u.role] ?? "default"} />
                </td>
                <td className="px-4 py-3 text-sm">
                  <Badge
                    label={u.verificationStatus}
                    variant={u.verificationStatus === "verified" ? "success" : "warning"}
                  />
                </td>
                <td className="px-4 py-3 text-sm">
                  <Badge label={u.isActive ? "Active" : "Suspended"} variant={u.isActive ? "success" : "danger"} />
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{formatDateShort(u.createdAt)}</td>
                {isSuperAdmin && (
                  <td className="px-4 py-3 text-sm">
                    {u.role !== "super_admin" && (
                      <Button
                        size="sm"
                        variant={u.isActive ? "danger" : "secondary"}
                        onClick={() => toggleSuspend(u)}
                      >
                        {u.isActive ? "Suspend" : "Reactivate"}
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}