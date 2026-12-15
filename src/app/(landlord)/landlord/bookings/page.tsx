"use client";

import { useBookings } from "@/features/bookings/hooks/useBookings";
import { BookingCard } from "@/features/bookings/components/BookingCard";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { CalendarCheck } from "lucide-react";

export default function LandlordBookingsPage() {
  const { bookings, loading, error, refresh } = useBookings();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Site visit requests"
        subtitle={`${bookings.filter((b) => b.status === "pending").length} pending`}
      />

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings yet"
          description="Booking requests will appear here once tenants schedule site visits"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {bookings.map((b) => (
            <BookingCard key={b.id} booking={b} onUpdate={refresh} />
          ))}
        </div>
      )}
    </div>
  );
}