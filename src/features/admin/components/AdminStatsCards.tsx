import { prisma } from "@/lib/prisma";
import { Building2, Users, CalendarCheck, Clock, LifeBuoy, TrendingUp } from "lucide-react";

async function getAdminStats() {
  const [
    totalProperties, pendingProperties, approvedProperties,
    totalLandlords,  pendingLandlords,  totalBookings, openTickets,
  ] = await Promise.all([
    prisma.property.count(),
    prisma.property.count({ where: { status: "pending"  } }),
    prisma.property.count({ where: { status: "approved" } }),
    prisma.user.count({     where: { role:   "landlord"  } }),
    prisma.user.count({     where: { role: "landlord", verificationStatus: "pending" } }),
    prisma.booking.count(),
    prisma.supportTicket.count({ where: { status: "open" } }),
  ]);

  return {
    totalProperties, pendingProperties, approvedProperties,
    totalLandlords,  pendingLandlords,  totalBookings, openTickets,
  };
}

export async function AdminStatsCards() {
  const s = await getAdminStats();

  const cards = [
    { label: "Total properties",  value: s.totalProperties,    icon: Building2,    color: "bg-blue-50   dark:bg-blue-950   text-blue-600   dark:text-blue-400"   },
    { label: "Pending review",    value: s.pendingProperties,  icon: Clock,        color: "bg-yellow-50 dark:bg-yellow-950 text-yellow-600 dark:text-yellow-400" },
    { label: "Approved listings", value: s.approvedProperties, icon: TrendingUp,   color: "bg-green-50  dark:bg-green-950  text-green-600  dark:text-green-400"  },
    { label: "Total landlords",   value: s.totalLandlords,     icon: Users,        color: "bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400" },
    { label: "Pending landlords", value: s.pendingLandlords,   icon: Users,        color: "bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400" },
    { label: "Total bookings",    value: s.totalBookings,      icon: CalendarCheck, color: "bg-teal-50  dark:bg-teal-950  text-teal-600  dark:text-teal-400"    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {cards.map((c) => (
        <div key={c.label}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100
            dark:border-gray-800 shadow-sm p-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
            <c.icon size={20} />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{c.value}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{c.label}</p>
        </div>
      ))}
    </div>
  );
}