"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { Badge } from "@/components/ui/Badge";
import { formatDateShort, formatRelativeTime } from "@/utils/formatDate";
import {
  ArrowLeft, Mail, Phone, Calendar,
  CheckCircle2, TicketCheck, Activity,
} from "lucide-react";

interface AdminAction {
  id:          string;
  action:      string;
  targetType:  string;
  targetId:    string;
  details:     string | null;
  performedAt: Date;
}

interface AssignedTicket {
  id:       string;
  subject:  string;
  status:   string;
  createdAt: Date;
  landlord: { fullLegalName: string | null; email: string };
}

interface AdminDetail {
  id:                 string;
  email:              string;
  fullLegalName:      string | null;
  phoneNumber:        string | null;
  isActive:           boolean;
  emailVerified:      boolean;
  verificationStatus: string;
  createdAt:          Date;
  adminActions:       AdminAction[];
  assignedTickets:    AssignedTicket[];
}

const ACTION_COLORS: Record<string, string> = {
  ADMIN_CREATED:    "text-green-600 bg-green-50",
  ADMIN_UPDATED:    "text-blue-600 bg-blue-50",
  ADMIN_DELETED:    "text-red-600 bg-red-50",
  USER_SUSPENDED:   "text-orange-600 bg-orange-50",
  USER_REACTIVATED: "text-green-600 bg-green-50",
  PASSWORD_RESET:   "text-purple-600 bg-purple-50",
  TICKET_CREATED:   "text-teal-600 bg-teal-50",
};

const TICKET_STATUS_VARIANTS: Record<string, "warning" | "info" | "success" | "default"> = {
  open:        "warning",
  in_progress: "info",
  resolved:    "success",
  closed:      "default",
};

export default function AdminDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [admin,   setAdmin]   = useState<AdminDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState<"activity" | "tickets">("activity");

  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => r.json())
      .then((d) => setAdmin(d.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading admin profile..." />;
  if (!admin)  return (
    <div className="text-center py-16">
      <p className="text-gray-500 text-sm">Admin not found.</p>
      <Link href="/admin/admin-management" className="text-blue-600 hover:underline text-sm mt-2 block">
        Back to admin management
      </Link>
    </div>
  );

  const resolvedTickets = admin.assignedTickets.filter((t) => t.status === "resolved" || t.status === "closed").length;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/admin-management" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <SectionHeader title={admin.fullLegalName ?? "Admin"} subtitle="Administrator profile & activity" />
      </div>

      {/* Profile card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-blue-700">
                {(admin.fullLegalName ?? admin.email)[0].toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 text-lg">{admin.fullLegalName ?? "—"}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge label={admin.isActive ? "Active" : "Suspended"} variant={admin.isActive ? "success" : "danger"} />
                <Badge label="Admin" variant="info" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-5 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Mail size={14} className="text-gray-400 flex-shrink-0" />
            {admin.email}
          </div>
          {admin.phoneNumber && (
            <div className="flex items-center gap-2 text-gray-600">
              <Phone size={14} className="text-gray-400 flex-shrink-0" />
              <a href={`tel:${admin.phoneNumber}`} className="hover:text-blue-600">{admin.phoneNumber}</a>
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar size={14} className="text-gray-400 flex-shrink-0" />
            Joined {formatDateShort(admin.createdAt)}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <CheckCircle2 size={14} className="text-gray-400 flex-shrink-0" />
            Email {admin.emailVerified ? "verified" : "not verified"}
          </div>
        </div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Actions performed", value: admin.adminActions.length,  icon: Activity,     color: "bg-purple-50 text-purple-600" },
          { label: "Tickets assigned",  value: admin.assignedTickets.length, icon: TicketCheck, color: "bg-blue-50   text-blue-600"   },
          { label: "Tickets resolved",  value: resolvedTickets,              icon: CheckCircle2, color: "bg-green-50 text-green-600"  },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${s.color}`}>
              <s.icon size={16} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100">
          {(["activity", "tickets"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors
                ${tab === t ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50" : "text-gray-500 hover:text-gray-700"}`}
            >
              {t === "activity" ? `Activity log (${admin.adminActions.length})` : `Tickets (${admin.assignedTickets.length})`}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === "activity" && (
            admin.adminActions.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No actions recorded yet</p>
            ) : (
              <div className="space-y-2">
                {admin.adminActions.map((action, i) => (
                  <motion.div
                    key={action.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="flex items-start justify-between gap-3 py-2.5 border-b border-gray-50 last:border-0"
                  >
                    <div className="flex items-start gap-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5 ${ACTION_COLORS[action.action] ?? "bg-gray-100 text-gray-600"}`}>
                        {action.action.replace(/_/g, " ")}
                      </span>
                      <p className="text-sm text-gray-600">{action.details ?? `${action.targetType} ${action.targetId}`}</p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">{formatRelativeTime(action.performedAt)}</span>
                  </motion.div>
                ))}
              </div>
            )
          )}

          {tab === "tickets" && (
            admin.assignedTickets.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No tickets assigned</p>
            ) : (
              <div className="space-y-2">
                {admin.assignedTickets.map((ticket, i) => (
                  <motion.div
                    key={ticket.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="flex items-start justify-between gap-3 py-2.5 border-b border-gray-50 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">{ticket.subject}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {ticket.landlord.fullLegalName ?? ticket.landlord.email} · {formatRelativeTime(ticket.createdAt)}
                      </p>
                    </div>
                    <Badge
                      label={ticket.status.replace("_", " ")}
                      variant={TICKET_STATUS_VARIANTS[ticket.status] ?? "default"}
                    />
                  </motion.div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}