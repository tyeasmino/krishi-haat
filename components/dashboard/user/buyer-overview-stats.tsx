"use client"

import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { formatBdt, formatKg } from "@/lib/krishi"
import type { BuyerStats } from "@/lib/types"

export function BuyerOverviewStats({ stats }: { stats: BuyerStats | null }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardStatCard
        label="Total orders"
        value={stats ? String(stats.totalOrders) : "—"}
        hint="Your lifetime pre-orders"
        icon="clipboard"
      />
      <DashboardStatCard
        label="Active orders"
        value={stats ? String(stats.activeOrders) : "—"}
        hint="Confirmed and dispatched"
        icon="sprout"
        tone="success"
      />
      <DashboardStatCard
        label="Kg purchased"
        value={stats ? formatKg(stats.totalKgPurchased) : "—"}
        hint="From paid pre-orders"
        icon="boxes"
        tone="info"
      />
      <DashboardStatCard
        label="Total spent"
        value={stats ? formatBdt(stats.totalSpent) : "—"}
        hint="Validated payments only"
        icon="wallet"
        tone="warning"
      />
    </div>
  )
}
