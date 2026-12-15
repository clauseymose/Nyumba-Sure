"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";

interface RoleManagerProps {
  userId:       string;
  currentRole:  string;
  onChanged?:   () => void;
}

const ASSIGNABLE_ROLES = [
  { value: "tenant",   label: "Tenant"   },
  { value: "landlord", label: "Landlord" },
  { value: "admin",    label: "Admin"    },
];

export function RoleManager({ userId, currentRole, onChanged }: RoleManagerProps) {
  const toast = useToast();
  const [role,    setRole]    = useState(currentRole);
  const [saving,  setSaving]  = useState(false);

  async function handleSave() {
    if (role === currentRole) return;
    setSaving(true);
    try {
      const res  = await fetch(`/api/admin/users/${userId}/role`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Role updated");
      onChanged?.();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
      setRole(currentRole);
    } finally {
      setSaving(false);
    }
  }

  if (currentRole === "super_admin") {
    return <span className="text-xs text-gray-400">Super admin role is fixed</span>;
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5
          bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300
          focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {ASSIGNABLE_ROLES.map((r) => (
          <option key={r.value} value={r.value}>{r.label}</option>
        ))}
      </select>
      {role !== currentRole && (
        <Button size="sm" loading={saving} onClick={handleSave}>Save</Button>
      )}
    </div>
  );
}