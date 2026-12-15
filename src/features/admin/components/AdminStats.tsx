import { Building2, Users, CalendarCheck, Clock } from "lucide-react";

interface StatsData {
  totalProperties:    number;
  pendingProperties:  number;
  approvedProperties: number;
  totalLandlords:     number;
  pendingLandlords:   number;
  totalBookings:      number;
}

export function AdminStats({ stats }: { stats: StatsData }) {
  const cards = [
    { label: "Total properties",  value: stats.totalProperties,    icon: Building2,    color: "bg-blue-50 text-blue-600" },
    { label: "Pending review",    value: stats.pendingProperties,  icon: Clock,        color: "bg-yellow-50 text-yellow-600" },
    { label: "Approved listings", value: stats.approvedProperties, icon: Building2,    color: "bg-green-50 text-green-600" },
    { label: "Landlords",         value: stats.totalLandlords,     icon: Users,        color: "bg-purple-50 text-purple-600" },
    { label: "Pending landlords", value: stats.pendingLandlords,   icon: Users,        color: "bg-orange-50 text-orange-600" },
    { label: "Total bookings",    value: stats.totalBookings,      icon: CalendarCheck, color: "bg-teal-50 text-teal-600" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
            <c.icon size={20} />
          </div>
          <p className="text-2xl font-bold text-gray-900">{c.value}</p>
          <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
        </div>
      ))}
    </div>
  );
}