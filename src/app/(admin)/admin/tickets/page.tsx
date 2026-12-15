"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { formatRelativeTime } from "@/utils/formatDate";
import { TicketWithDetails } from "@/features/tickets/types/ticket.types";
import { ChevronDown, ChevronUp, Phone } from "lucide-react";

const STATUS_VARIANTS: Record<string, "warning" | "info" | "success" | "danger" | "default"> = {
  open:        "warning",
  in_progress: "info",
  resolved:    "success",
  closed:      "default",
};

const STATUS_ACTIONS: Record<string, { label: string; next: string }[]> = {
  open:        [{ label: "Start working", next: "in_progress" }],
  in_progress: [{ label: "Mark resolved",  next: "resolved" }, { label: "Close ticket", next: "closed" }],
  resolved:    [{ label: "Reopen",         next: "open" },      { label: "Close ticket", next: "closed" }],
  closed:      [{ label: "Reopen",         next: "open" }],
};

export default function AdminTicketsPage() {
  const { data: session } = useSession();
  const toast = useToast();
  const [tickets,   setTickets]   = useState<TicketWithDetails[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [expanded,  setExpanded]  = useState<string | null>(null);
  const [replying,  setReplying]  = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const res  = await fetch("/api/tickets");
    const data = await res.json();
    setTickets(data.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(ticketId: string, status: string) {
    try {
      const res  = await fetch(`/api/tickets/${ticketId}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Ticket updated");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  async function handleReply(ticketId: string) {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const res  = await fetch(`/api/tickets/${ticketId}/replies`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ message: replyText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Reply sent");
      setReplying(null);
      setReplyText("");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function assignToMe(ticketId: string) {
    if (!session?.user?.id) return;
    try {
      const res  = await fetch(`/api/tickets/${ticketId}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ assignedAdminId: session.user.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Ticket assigned to you");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Support tickets"
        subtitle={`${tickets.filter((t) => t.status === "open").length} open`}
      />

      {loading ? <LoadingState /> : (
        <div className="space-y-3 max-w-3xl">
          {tickets.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-12">No tickets yet</p>
          ) : tickets.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div
                className="flex items-start justify-between gap-3 p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpanded(expanded === t.id ? null : t.id)}
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">{t.subject}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t.landlord.fullLegalName ?? t.landlord.email}
                    {t.assignedAdmin && <span className="text-blue-600"> · Assigned to {t.assignedAdmin.fullLegalName}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge label={t.status.replace("_", " ")} variant={STATUS_VARIANTS[t.status]} />
                  {expanded === t.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </div>

              {expanded === t.id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    {t.landlord.phoneNumber && (
                      <a href={`tel:${t.landlord.phoneNumber}`} className="flex items-center gap-1 text-blue-600 hover:underline">
                        <Phone size={13} /> {t.landlord.phoneNumber}
                      </a>
                    )}
                    <span className="text-gray-400">{formatRelativeTime(t.createdAt)}</span>
                  </div>

                  <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3">{t.message}</p>

                  {t.replies.length > 0 && (
                    <div className="space-y-2">
                      {t.replies.map((r) => (
                        <div
                          key={r.id}
                          className={`rounded-xl p-3 text-sm ${
                            r.author.role === "landlord"
                              ? "bg-blue-50 text-blue-900 mr-8"
                              : "bg-gray-100 text-gray-800 ml-8"
                          }`}
                        >
                          <p className="font-medium text-xs mb-1 opacity-70">
                            {r.author.fullLegalName ?? r.author.role} · {formatRelativeTime(r.createdAt)}
                          </p>
                          {r.message}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {!t.assignedAdminId && (
                      <Button size="sm" variant="outline" onClick={() => assignToMe(t.id)}>
                        Assign to me
                      </Button>
                    )}
                    {(STATUS_ACTIONS[t.status] ?? []).map((action) => (
                      <Button
                        key={action.next}
                        size="sm"
                        variant={action.next === "closed" ? "danger" : "secondary"}
                        onClick={() => updateStatus(t.id, action.next)}
                      >
                        {action.label}
                      </Button>
                    ))}
                    {replying === t.id ? (
                      <div className="w-full space-y-2 mt-1">
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          rows={3}
                          placeholder="Type your reply..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" loading={submitting} onClick={() => handleReply(t.id)}>Send</Button>
                          <Button size="sm" variant="ghost" onClick={() => { setReplying(null); setReplyText(""); }}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setReplying(t.id)}>Reply</Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}