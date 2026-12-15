"use client";

import { useAdminStats } from "@/features/admin/hooks/useAdmin";
import { AdminStats } from "@/features/admin/components/AdminStats";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";

export default function AdminAnalyticsPage() {
  const { stats, loading } = useAdminStats();

  return (
    <div className="space-y-6">
      <SectionHeader title="Platform analytics" subtitle="Live stats across all users and listings" />
      {loading || !stats ? <LoadingState /> : <AdminStats stats={stats} />}
    </div>
  );
}