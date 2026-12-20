"use client"

import * as React from "react"

import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { apiFetch } from "@/lib/api"
import { formatBdt, formatKg } from "@/lib/krishi"
import type { OperatorStats } from "@/lib/types"

type StatsResponse = { success: boolean; data: OperatorStats }

const EMPTY: OperatorStats = {
  totalBatches: 0,
  openBatches: 0,
  totalKgSold: 0,
  totalRevenue: 0,
}

export function OperatorOverviewStats() {
  const [stats, setStats] = React.useState<OperatorStats | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<StatsResponse>("/api/v1/orders/operator-stats")
      .then((res) => {
        if (!cancelled) setStats(res.data ?? EMPTY)
      })
      .catch(() => {
        if (!cancelled) setStats(EMPTY)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
      />
      <DashboardStatCard
        label="Total kg sold"
        value={stats ? formatKg(stats.totalKgSold) : "—"}
        hint="Paid pre-orders"
        icon="clipboard"
      />
      <DashboardStatCard
        label="Revenue"
        value={stats ? formatBdt(stats.totalRevenue) : "—"}
        hint="From valid payments"
        icon="wallet"
      />
    </div>
  )
}
