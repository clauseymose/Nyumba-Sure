import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Building2, CalendarCheck, MessageSquare, Clock, TrendingUp } from "lucide-react";

async function getLandlordStats(landlordId: string) {
  const [totalProps, approvedProps, pendingProps, pendingBookings, unreadMessages] =
    await Promise.all([
      prisma.property.count({ where: { landlordId } }),
      prisma.property.count({ where: { landlordId, status: "approved" } }),
      prisma.property.count({ where: { landlordId, status: "pending"  } }),
      prisma.booking.count({  where: { landlordId, status: "pending"  } }),
      prisma.message.count({  where: { landlordId, read: false         } }),
    ]);
  return { totalProps, approvedProps, pendingProps, pendingBookings, unreadMessages };
}

export async function LandlordStats() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const stats = await getLandlordStats(session.user.id);

  const cards = [
    { label: "Total properties",  value: stats.totalProps,       icon: Building2,     href: "/landlord/properties", color: "text-blue-600   bg-blue-50   dark:bg-blue-950   dark:text-blue-400"   },
    { label: "Approved listings", value: stats.approvedProps,    icon: TrendingUp,    href: "/landlord/properties", color: "text-green-600  bg-green-50  dark:bg-green-950  dark:text-green-400"  },
    { label: "Pending review",    value: stats.pendingProps,     icon: Clock,         href: "/landlord/properties", color: "text-yellow-600 bg-yellow-50 dark:bg-yellow-950 dark:text-yellow-400" },
    { label: "New bookings",      value: stats.pendingBookings,  icon: CalendarCheck, href: "/landlord/bookings",   color: "text-purple-600 bg-purple-50 dark:bg-purple-950 dark:text-purple-400" },
    { label: "Unread messages",   value: stats.unreadMessages,   icon: MessageSquare, href: "/landlord/messages",   color: "text-pink-600   bg-pink-50   dark:bg-pink-950   dark:text-pink-400"   },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((c) => (
        <Link
          key={c.label}
          href={c.href}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100
            dark:border-gray-800 shadow-sm p-4 hover:shadow-md transition-all group"
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
            <c.icon size={18} />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{c.value}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{c.label}</p>
        </Link>
      ))}
    </div>
  );
}