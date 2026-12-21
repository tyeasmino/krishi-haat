"use client"

import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { formatBdt } from "@/lib/krishi"
import type { AdminOrderStats } from "@/lib/types"

export function AdminOverviewStats({ stats }: { stats: AdminOrderStats | null }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardStatCard
        label="Total users"
        value={stats ? String(stats.totalUsers) : "—"}
        hint="All registered accounts"
        icon="users"
      />
      <DashboardStatCard
        label="Operators"
        value={stats ? String(stats.totalOperators) : "—"}
        hint={`${stats?.pendingVerification ?? 0} awaiting verification`}
        icon="clipboard"
        tone="info"
      />
      <DashboardStatCard
        label="Batches"
        value={stats ? String(stats.totalBatches) : "—"}
        hint="Across all farm groups"
        icon="boxes"
        tone="success"
      />
      <DashboardStatCard
        label="Revenue"
        value={stats ? formatBdt(stats.totalRevenue) : "—"}
        hint="From valid payments"
        icon="wallet"
        tone="warning"
      />
    </div>
  )
}
