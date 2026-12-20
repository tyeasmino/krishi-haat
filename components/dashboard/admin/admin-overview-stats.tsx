"use client"

import * as React from "react"

import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { apiFetch } from "@/lib/api"
import { formatBdt } from "@/lib/krishi"
import type { AdminOrderStats } from "@/lib/types"

type StatsResponse = { success: boolean; data: AdminOrderStats }

export function AdminOverviewStats() {
  const [stats, setStats] = React.useState<AdminOrderStats | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<StatsResponse>("/api/v1/orders/admin-stats")
      .then((res) => {
        if (!cancelled) setStats(res.data)
      })
      .catch(() => {
        if (!cancelled) setStats(null)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <DashboardStatCard
        label="Total users"
        value={stats ? String(stats.totalUsers) : "—"}
        hint="All registered accounts"
        icon="users"
      />
      <DashboardStatCard
        label="Operators"
        value={stats ? String(stats.totalOperators) : "—"}
        hint={`${stats?.pendingVerification ?? 0} waiting for verification`}
        icon="clipboard"
      />
      <DashboardStatCard
        label="Batches"
        value={stats ? String(stats.totalBatches) : "—"}
        hint="All harvest batches"
        icon="boxes"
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
