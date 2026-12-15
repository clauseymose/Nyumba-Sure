"use client";

import { useEffect, useState } from "react";
import { approveProperty, rejectProperty } from "../services/admin.service";
import { PropertyWithLandlord } from "@/features/properties/types/property.types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/hooks/useToast";
import { formatPrice } from "@/utils/formatCurrency";
import { formatDateShort } from "@/utils/formatDate";
import { Bed, Bath, MapPin } from "lucide-react";
import Image from "next/image";

interface PendingPropertiesProps {
  onUpdate?: () => void;
}

export function PendingProperties({ onUpdate }: PendingPropertiesProps) {
  const [properties, setProperties] = useState<PropertyWithLandlord[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [rejectId,   setRejectId]   = useState<string | null>(null);
  const [reason,     setReason]     = useState("");
  const toast = useToast();

  async function load() {
    setLoading(true);
    const res  = await fetch("/api/properties/pending");
    const data = await res.json();
    setProperties(data.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(id: string) {
    try {
      await approveProperty(id);
      toast.success("Property approved and listed!");
      load();
      onUpdate?.();
    } catch (e: any) { toast.error(e.message); }
  }

  async function handleReject(id: string) {
    if (!reason.trim()) { toast.error("Please provide a rejection reason"); return; }
    try {
      await rejectProperty(id, reason);
      toast.success("Property rejected.");
      setRejectId(null);
      setReason("");
      load();
      onUpdate?.();
    } catch (e: any) { toast.error(e.message); }
  }

  if (loading) return <div className="text-sm text-gray-400 py-8 text-center">Loading...</div>;
  if (properties.length === 0) return (
    <div className="text-sm text-gray-400 py-12 text-center">No pending properties.</div>
  );

  return (
    <div className="space-y-4">
      {properties.map((p) => (
        <div key={p.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex gap-4 p-4">
            <div className="relative w-24 h-20 rounded-xl overflow-hidden flex-shrink-0">
              <Image src={p.images[0] ?? ""} alt={p.title} fill className="object-cover" sizes="96px" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-900 line-clamp-1">{p.title}</h3>
                <span className="text-sm font-bold text-blue-600 flex-shrink-0">{formatPrice(p.price)}/mo</span>
              </div>
              <p className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                <MapPin size={11} />{p.city}{p.estate ? `, ${p.estate}` : ""}
              </p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Bed size={11} />{p.bedrooms}bd</span>
                <span className="flex items-center gap-1"><Bath size={11} />{p.bathrooms}ba</span>
                <span className="text-gray-400">by {p.landlord.fullLegalName}</span>
              </div>
            </div>
          </div>

          {rejectId === p.id ? (
            <div className="px-4 pb-4 space-y-2">
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                placeholder="Reason for rejection..."
                className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm
                  focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
              />
              <div className="flex gap-2">
                <Button size="sm" variant="danger" onClick={() => handleReject(p.id)} fullWidth>
                  Confirm rejection
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { setRejectId(null); setReason(""); }}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2 px-4 pb-4">
              <Button size="sm" onClick={() => handleApprove(p.id)} fullWidth>Approve</Button>
              <Button size="sm" variant="danger" onClick={() => setRejectId(p.id)} fullWidth>Reject</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}