"use client";

import { useEffect, useState } from "react";
import { fetchLandlordBookings } from "../services/booking.service";
import { BookingWithProperty } from "../types/booking.types";

export function useBookings() {
  const [bookings, setBookings] = useState<BookingWithProperty[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await fetchLandlordBookings();
      setBookings(data.data ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return { bookings, loading, error, refresh: load };
}