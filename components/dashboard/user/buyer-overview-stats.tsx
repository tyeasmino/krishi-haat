"use client"

import * as React from "react"

import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { apiFetch } from "@/lib/api"
import { formatBdt, formatKg } from "@/lib/krishi"
import type { BuyerStats } from "@/lib/types"

type StatsResponse = { success: boolean; data: BuyerStats }

const EMPTY: BuyerStats = {
  totalOrders: 0,
  activeOrders: 0,
  totalKgPurchased: 0,
  totalSpent: 0,
}

export function BuyerOverviewStats() {
  const [stats, setStats] = React.useState<BuyerStats | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<StatsResponse>("/api/v1/orders/my/stats")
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
        label="Total orders"
        value={stats ? String(stats.totalOrders) : "—"}
        hint="Your lifetime orders"
        icon="clipboard"
      />
      <DashboardStatCard
        label="Active orders"
        value={stats ? String(stats.activeOrders) : "—"}
        hint="Confirmed and dispatched"
        icon="sprout"
      />
      <DashboardStatCard
        label="Kg purchased"
        value={stats ? formatKg(stats.totalKgPurchased) : "—"}
        hint="Paid pre-orders"
        icon="boxes"
      />
      <DashboardStatCard
        label="Total spent"
        value={stats ? formatBdt(stats.totalSpent) : "—"}
        hint="Validated payments"
        icon="receipt"
      />
    </div>
  )
}
