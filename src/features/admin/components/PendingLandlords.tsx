"use client";

import { useEffect, useState } from "react";
import { verifyLandlord, rejectLandlord } from "../services/admin.service";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { formatDateShort } from "@/utils/formatDate";
import { Phone, Mail, CreditCard, Briefcase } from "lucide-react";

interface PendingLandlord {
  id:    string;
  email: string;
  fullLegalName: string | null;
  createdAt: Date;
  landlordProfile: {
    fullLegalName:     string;
    phoneNumber:       string;
    nationalId:        string;
    businessName?:     string | null;
    propertyOwnership: string;
  } | null;
}

export function PendingLandlords({ onUpdate }: { onUpdate?: () => void }) {
  const [landlords, setLandlords] = useState<PendingLandlord[]>([]);
  const [loading,   setLoading]   = useState(true);
  const toast = useToast();

  async function load() {
    setLoading(true);
    const res  = await fetch("/api/landlords/pending");
    const data = await res.json();
    setLandlords(data.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleAction(id: string, action: "verify" | "reject") {
    try {
      if (action === "verify") await verifyLandlord(id);
      else                     await rejectLandlord(id);
      toast.success(action === "verify" ? "Landlord verified!" : "Landlord rejected.");
      load();
      onUpdate?.();
    } catch (e: any) { toast.error(e.message); }
  }

  if (loading) return <div className="text-sm text-gray-400 py-8 text-center">Loading...</div>;
  if (landlords.length === 0) return (
    <div className="text-sm text-gray-400 py-12 text-center">No pending landlords.</div>
  );

  return (
    <div className="space-y-4">
      {landlords.map((l) => (
        <div key={l.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <p className="font-semibold text-gray-900">{l.landlordProfile?.fullLegalName ?? l.fullLegalName}</p>
              <p className="text-xs text-gray-400">Registered {formatDateShort(l.createdAt)}</p>
            </div>
          </div>

          {l.landlordProfile && (
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-4">
              <span className="flex items-center gap-1.5"><Phone size={13} />{l.landlordProfile.phoneNumber}</span>
              <span className="flex items-center gap-1.5"><Mail  size={13} />{l.email}</span>
              <span className="flex items-center gap-1.5"><CreditCard size={13} />ID: {l.landlordProfile.nationalId}</span>
              <span className="flex items-center gap-1.5"><Briefcase size={13} />
                {l.landlordProfile.propertyOwnership.replace(/_/g, " ")}
              </span>
            </div>
          )}

          <div className="flex gap-2">
            <Button size="sm" onClick={() => handleAction(l.id, "verify")} fullWidth>Verify</Button>
            <Button size="sm" variant="danger" onClick={() => handleAction(l.id, "reject")} fullWidth>Reject</Button>
          </div>
        </div>
      ))}
    </div>
  );
}