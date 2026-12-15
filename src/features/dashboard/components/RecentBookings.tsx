import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { CalendarCheck, ArrowRight } from "lucide-react";

async function getRecentBookings(landlordId: string) {
  return prisma.booking.findMany({
    where:   { landlordId },
    orderBy: { createdAt: "desc" },
    take:    5,
    select: {
      id:         true,
      tenantName: true,
      visitDate:  true,
      visitTime:  true,
      status:     true,
      property:   { select: { id: true, title: true } },
    },
  });
}

const STATUS_VARIANTS: Record<string, "warning" | "success" | "danger" | "default"> = {
  pending:   "warning",
  confirmed: "success",
  cancelled: "danger",
  completed: "default",
};

export async function RecentBookings() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const bookings = await getRecentBookings(session.user.id);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100
      dark:border-gray-800 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <CalendarCheck size={16} className="text-blue-500" />
          Recent bookings
        </h3>
        <Link
          href="/landlord/bookings"
          className="text-xs text-blue-600 dark:text-blue-400 hover:underline
            flex items-center gap-1"
        >
          View all <ArrowRight size={12} />
        </Link>
      </div>

      {bookings.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
          No bookings yet
        </p>
      ) : (
        <div className="space-y-2">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between py-2.5 border-b
                border-gray-50 dark:border-gray-800 last:border-0 text-sm gap-2"
            >
              <div className="min-w-0">
                <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                  {b.tenantName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {b.property.title}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs text-gray-400 hidden sm:block">
                  {b.visitDate}
                </span>
                <Badge label={b.status} variant={STATUS_VARIANTS[b.status] ?? "default"} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}