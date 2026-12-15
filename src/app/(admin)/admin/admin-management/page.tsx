"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import Link from "next/link";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { LoadingState } from "@/components/shared/LoadingState";
import { useToast } from "@/hooks/useToast";
import { formatDateShort } from "@/utils/formatDate";
import {
  Plus, Eye, Trash2, KeyRound, ShieldOff, ShieldCheck,
  Search, Users, UserCheck, UserX,
} from "lucide-react";

interface AdminUser {
  id:            string;
  email:         string;
  fullLegalName: string | null;
  phoneNumber:   string | null;
  isActive:      boolean;
  emailVerified: boolean;
  createdAt:     Date;
  role:          string;
}

type ModalType = "create" | "edit" | "delete" | "reset-password" | null;

const rowVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 6,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
    },
  },
};

export default function AdminManagementPage() {
  const toast = useToast();

  const [admins,   setAdmins]   = useState<AdminUser[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [modal,    setModal]    = useState<ModalType>(null);
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [saving,   setSaving]   = useState(false);

  const [createForm, setCreateForm] = useState({
    email: "", fullLegalName: "", phoneNumber: "", password: "", confirmPassword: "",
  });
  const [editForm, setEditForm] = useState({
    fullLegalName: "", phoneNumber: "",
  });
  const [newPassword, setNewPassword] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/admin/users?role=admin");
      const data = await res.json();
      setAdmins(data.data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = admins.filter((a) => {
    const q = search.toLowerCase();
    return (
      a.email.toLowerCase().includes(q) ||
      (a.fullLegalName ?? "").toLowerCase().includes(q)
    );
  });

  function openEdit(admin: AdminUser) {
    setSelected(admin);
    setEditForm({ fullLegalName: admin.fullLegalName ?? "", phoneNumber: admin.phoneNumber ?? "" });
    setModal("edit");
  }

  function openDelete(admin: AdminUser) {
    setSelected(admin);
    setModal("delete");
  }

  function openResetPassword(admin: AdminUser) {
    setSelected(admin);
    setNewPassword("");
    setModal("reset-password");
  }

  function closeModal() {
    setModal(null);
    setSelected(null);
    setSaving(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (createForm.password !== createForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setSaving(true);
    try {
      const res  = await fetch("/api/admin/users", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          email:         createForm.email,
          fullLegalName: createForm.fullLegalName,
          phoneNumber:   createForm.phoneNumber || undefined,
          password:      createForm.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Admin created successfully");
      setCreateForm({ email: "", fullLegalName: "", phoneNumber: "", password: "", confirmPassword: "" });
      closeModal();
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create admin");
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res  = await fetch(`/api/admin/users/${selected.id}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Admin updated");
      closeModal();
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selected) return;
    setSaving(true);
    try {
      const res  = await fetch(`/api/admin/users/${selected.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Admin deleted");
      closeModal();
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setSaving(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res  = await fetch(`/api/admin/users/${selected.id}/reset-password`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Password reset successfully");
      closeModal();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  async function toggleSuspend(admin: AdminUser) {
    try {
      const res  = await fetch(`/api/admin/users/${admin.id}/suspend`, { method: "PATCH" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(data.message);
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  const stats = {
    total:     admins.length,
    active:    admins.filter((a) => a.isActive).length,
    suspended: admins.filter((a) => !a.isActive).length,
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Admin management"
        subtitle="Create, edit and manage platform administrators"
        action={
          <Button size="sm" onClick={() => setModal("create")}>
            <Plus size={15} /> Add admin
          </Button>
        }
      />

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total admins",     value: stats.total,     icon: Users,      color: "bg-blue-50   text-blue-600"  },
          { label: "Active",           value: stats.active,    icon: UserCheck,  color: "bg-green-50  text-green-600" },
          { label: "Suspended",        value: stats.suspended, icon: UserX,      color: "bg-red-50    text-red-600"   },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.22 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${s.color}`}>
              <s.icon size={17} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search admins..."
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl
            focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      {/* Table */}
      {loading ? (
        <LoadingState message="Loading admins..." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {["Admin", "Email", "Phone", "Status", "Joined", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <AnimatePresence>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">
                      {search ? "No admins match your search" : "No admins yet. Create one above."}
                    </td>
                  </tr>
                ) : filtered.map((admin, i) => (
                  <motion.tr
                    key={admin.id}
                    custom={i}
                    variants={rowVariants}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, x: -10, transition: { duration: 0.15 } }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold text-blue-700">
                            {(admin.fullLegalName ?? admin.email)[0].toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {admin.fullLegalName ?? "—"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{admin.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{admin.phoneNumber ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge
                        label={admin.isActive ? "Active" : "Suspended"}
                        variant={admin.isActive ? "success" : "danger"}
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDateShort(admin.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link href={`/admin/admin-management/${admin.id}`}>
                          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors" title="View details">
                            <Eye size={15} />
                          </button>
                        </Link>
                        <button
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                          title="Edit"
                          onClick={() => openEdit(admin)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors"
                          title="Reset password"
                          onClick={() => openResetPassword(admin)}
                        >
                          <KeyRound size={15} />
                        </button>
                        <button
                          className={`p-1.5 rounded-lg transition-colors ${
                            admin.isActive
                              ? "hover:bg-yellow-50 text-yellow-600"
                              : "hover:bg-green-50  text-green-600"
                          }`}
                          title={admin.isActive ? "Suspend" : "Reactivate"}
                          onClick={() => toggleSuspend(admin)}
                        >
                          {admin.isActive ? <ShieldOff size={15} /> : <ShieldCheck size={15} />}
                        </button>
                        <button
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                          title="Delete"
                          onClick={() => openDelete(admin)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* ── Create Admin Modal ── */}
      <Modal isOpen={modal === "create"} onClose={closeModal} title="Create new admin" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full name"
              value={createForm.fullLegalName}
              onChange={(e) => setCreateForm((f) => ({ ...f, fullLegalName: e.target.value }))}
              placeholder="Jane Doe"
              required
            />
            <Input
              label="Phone (optional)"
              type="tel"
              value={createForm.phoneNumber}
              onChange={(e) => setCreateForm((f) => ({ ...f, phoneNumber: e.target.value }))}
              placeholder="+254 7XX XXX XXX"
            />
          </div>
          <Input
            label="Email address"
            type="email"
            value={createForm.email}
            onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="admin@nyumbasure.com"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Password"
              type="password"
              value={createForm.password}
              onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Min 8 characters"
              required
            />
            <Input
              label="Confirm password"
              type="password"
              value={createForm.confirmPassword}
              onChange={(e) => setCreateForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              placeholder="Re-enter password"
              required
            />
          </div>
          <div className="flex gap-3 pt-1">
            <Button type="submit" loading={saving} fullWidth>Create admin</Button>
            <Button type="button" variant="ghost" onClick={closeModal} fullWidth>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* ── Edit Admin Modal ── */}
      <Modal isOpen={modal === "edit"} onClose={closeModal} title={`Edit — ${selected?.fullLegalName ?? selected?.email}`} size="sm">
        <form onSubmit={handleEdit} className="space-y-4">
          <Input
            label="Full name"
            value={editForm.fullLegalName}
            onChange={(e) => setEditForm((f) => ({ ...f, fullLegalName: e.target.value }))}
            required
          />
          <Input
            label="Phone number"
            type="tel"
            value={editForm.phoneNumber}
            onChange={(e) => setEditForm((f) => ({ ...f, phoneNumber: e.target.value }))}
          />
          <div className="flex gap-3 pt-1">
            <Button type="submit" loading={saving} fullWidth>Save changes</Button>
            <Button type="button" variant="ghost" onClick={closeModal} fullWidth>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirm Modal ── */}
      <Modal isOpen={modal === "delete"} onClose={closeModal} title="Delete admin" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to permanently delete{" "}
            <strong>{selected?.fullLegalName ?? selected?.email}</strong>?
            This cannot be undone.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
            All their tickets, actions, and associated data will also be removed.
          </div>
          <div className="flex gap-3">
            <Button variant="danger" loading={saving} onClick={handleDelete} fullWidth>
              Yes, delete admin
            </Button>
            <Button variant="ghost" onClick={closeModal} fullWidth>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* ── Reset Password Modal ── */}
      <Modal isOpen={modal === "reset-password"} onClose={closeModal} title={`Reset password — ${selected?.fullLegalName ?? selected?.email}`} size="sm">
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min 8 characters"
            required
          />
          <div className="flex gap-3 pt-1">
            <Button type="submit" loading={saving} fullWidth>Reset password</Button>
            <Button type="button" variant="ghost" onClick={closeModal} fullWidth>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}