"use client";

import { useEffect, useState } from "react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { BarChart3, TrendingUp, Eye, CalendarCheck } from "lucide-react";

export default function LandlordAnalyticsPage() {
  const [data,    setData]    = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/properties?landlord=me").then((r) => r.json()),
      fetch("/api/bookings/landlords").then((r) => r.json()),
    ]).then(([props, bookings]) => {
      setData({ properties: props.data ?? [], bookings: bookings.data ?? [] });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;

  const props    = data.properties;
  const bookings = data.bookings;

  return (
    <div className="space-y-6">
      <SectionHeader title="Analytics" subtitle="Overview of your listings performance" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total listings",   value: props.length,                                            icon: BarChart3,     color: "bg-blue-50   text-blue-600" },
          { label: "Live listings",    value: props.filter((p: any) => p.status === "approved").length, icon: TrendingUp,   color: "bg-green-50  text-green-600" },
          { label: "Total bookings",   value: bookings.length,                                         icon: CalendarCheck, color: "bg-purple-50 text-purple-600" },
          { label: "Confirmed visits", value: bookings.filter((b: any) => b.status === "confirmed").length, icon: Eye,     color: "bg-teal-50   text-teal-600" },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
              <c.icon size={18} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{c.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recent bookings</h3>
        {bookings.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No bookings yet</p>
        ) : (
          <div className="space-y-2">
            {bookings.slice(0, 5).map((b: any) => (
              <div key={b.id} className="flex items-center justify-between py-2 border-b
                border-gray-50 last:border-0 text-sm">
                <span className="text-gray-800 font-medium">{b.tenantName}</span>
                <span className="text-gray-500">{b.visitDate} · {b.visitTime}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full
                  ${b.status === "confirmed" ? "bg-green-100 text-green-700"
                    : b.status === "pending" ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-600"}`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}