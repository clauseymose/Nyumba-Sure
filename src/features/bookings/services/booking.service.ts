import { CreateBookingData } from "../types/booking.types";

export async function createBooking(data: CreateBookingData) {
  const res = await fetch("/api/bookings", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to create booking");
  return json;
}

export async function fetchLandlordBookings() {
  const res = await fetch("/api/bookings/landlords");
  if (!res.ok) throw new Error("Failed to fetch bookings");
  return res.json();
}

export async function updateBookingStatus(id: string, status: string) {
  const res = await fetch(`/api/bookings/${id}/${status}`, { method: "PATCH" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to update booking");
  return json;
}