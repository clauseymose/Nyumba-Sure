"use client";

import { useEffect, useState } from "react";
import { fetchAdminStats } from "../services/admin.service";

interface AdminStats {
  totalProperties:    number;
  pendingProperties:  number;
  approvedProperties: number;
  totalLandlords:     number;
  pendingLandlords:   number;
  totalBookings:      number;
}

export function useAdminStats() {
  const [stats,   setStats]   = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await fetchAdminStats();
      setStats(data.data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return { stats, loading, error, refresh: load };
}