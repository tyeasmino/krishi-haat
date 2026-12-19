"use client"

import * as React from "react"

import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { apiFetch } from "@/lib/api"

type ListResponse = { data?: unknown[] }

export function AdminOverviewStats() {
  const [stats, setStats] = React.useState({
    users: "—",
    crops: "—",
    batches: "0",
    transactions: "0",
  })

  React.useEffect(() => {
    let cancelled = false

    async function load() {
      const [usersRes, cropsRes] = await Promise.allSettled([
        apiFetch<ListResponse>("/api/v1/users"),
        apiFetch<ListResponse>("/api/v1/crops?all=true"),
      ])

      if (cancelled) return

      setStats((prev) => ({
        ...prev,
        users:
          usersRes.status === "fulfilled" && Array.isArray(usersRes.value.data)
            ? String(usersRes.value.data.length)
            : prev.users,
        crops:
          cropsRes.status === "fulfilled" && Array.isArray(cropsRes.value.data)
            ? String(cropsRes.value.data.length)
            : prev.crops,
      }))
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <DashboardStatCard label="Users" value={stats.users} hint="Buyers, operators, admins" icon="users" />
      <DashboardStatCard label="Crops" value={stats.crops} hint="Master crop list" icon="leaf" />
      <DashboardStatCard label="Batches" value={stats.batches} hint="All harvest batches" icon="boxes" />
      <DashboardStatCard label="Transactions" value={stats.transactions} hint="SSLCommerz records" icon="wallet" />
    </div>
  )
}
