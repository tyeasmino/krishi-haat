"use client"

import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { formatBdt, formatKg } from "@/lib/krishi"
import type { OperatorStats } from "@/lib/types"

export function OperatorOverviewStats({ stats }: { stats: OperatorStats | null }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardStatCard
        label="Total batches"
        value={stats ? String(stats.totalBatches) : "—"}
        hint="Lifetime harvests"
        icon="boxes"
      />
      <DashboardStatCard
        label="Open batches"
        value={stats ? String(stats.openBatches) : "—"}
        hint="Accepting pre-orders"
        icon="sprout"
        tone="success"
      />
      <DashboardStatCard
        label="Total kg sold"
        value={stats ? formatKg(stats.totalKgSold) : "—"}
        hint="Paid pre-orders"
        icon="clipboard"
        tone="info"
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
