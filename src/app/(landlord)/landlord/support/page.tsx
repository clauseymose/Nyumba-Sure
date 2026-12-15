"use client";

import { useEffect, useState } from "react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/hooks/useToast";
import { formatRelativeTime } from "@/utils/formatDate";
import { TicketWithDetails } from "@/features/tickets/types/ticket.types";
import { MessageSquare, Plus, ChevronDown, ChevronUp } from "lucide-react";

const STATUS_VARIANTS: Record<string, "warning" | "info" | "success" | "danger" | "default"> = {
  open:        "warning",
  in_progress: "info",
  resolved:    "success",
  closed:      "default",
};

const PRIORITY_VARIANTS: Record<string, "danger" | "warning" | "info" | "default"> = {
  urgent: "danger",
  high:   "warning",
  medium: "info",
  low:    "default",
};

export default function LandlordSupportPage() {
  const toast = useToast();
  const [tickets,   setTickets]   = useState<TicketWithDetails[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [expanded,  setExpanded]  = useState<string | null>(null);
  const [replying,  setReplying]  = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ subject: "", message: "", priority: "medium" });

  async function load() {
    const res  = await fetch("/api/tickets");
    const data = await res.json();
    setTickets(data.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res  = await fetch("/api/tickets", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Support ticket created");
      setShowForm(false);
      setForm({ subject: "", message: "", priority: "medium" });
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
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

  return (
    <div className="space-y-6 max-w-3xl">
      <SectionHeader
        title="Support tickets"
        subtitle="Contact platform admins for help"
        action={
          <Button size="sm" onClick={() => setShowForm(true)}>
            <Plus size={15} /> New ticket
          </Button>
        }
      />

      {loading ? <LoadingState /> : tickets.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No tickets yet"
          description="Create a support ticket if you need help from an admin"
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div
                className="flex items-start justify-between gap-3 p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpanded(expanded === t.id ? null : t.id)}
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">{t.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatRelativeTime(t.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge label={t.priority} variant={PRIORITY_VARIANTS[t.priority]} />
                  <Badge label={t.status.replace("_", " ")} variant={STATUS_VARIANTS[t.status]} />
                  {expanded === t.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </div>

              {expanded === t.id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
                  <p className="text-sm text-gray-700">{t.message}</p>

                  {t.replies.length > 0 && (
                    <div className="space-y-2 mt-3">
                      {t.replies.map((r) => (
                        <div
                          key={r.id}
                          className={`rounded-xl p-3 text-sm ${
                            r.author.role === "landlord"
                              ? "bg-blue-50 text-blue-900 ml-4"
                              : "bg-gray-50 text-gray-800 mr-4"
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

                  {t.status !== "closed" && (
                    replying === t.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          rows={3}
                          placeholder="Type your reply..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                            focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" loading={submitting} onClick={() => handleReply(t.id)}>Send reply</Button>
                          <Button size="sm" variant="ghost" onClick={() => { setReplying(null); setReplyText(""); }}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setReplying(t.id)}>
                        Reply
                      </Button>
                    )
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Create support ticket" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Subject"
            value={form.subject}
            onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            placeholder="Briefly describe your issue"
            required
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Message <span className="text-red-500">*</span></label>
            <textarea
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              rows={4}
              placeholder="Describe your issue in detail..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              required
            />
          </div>
          <Button type="submit" loading={submitting} fullWidth>Submit ticket</Button>
        </form>
      </Modal>
    </div>
  );
}