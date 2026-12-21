"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Boxes,
  CircleCheck,
  CircleX,
  Landmark,
  Leaf,
  Loader2,
  ReceiptText,
  ShieldCheck,
} from "lucide-react"

import { BreakdownChart } from "@/components/dashboard/analytics/breakdown-chart"
import { RevenueChart } from "@/components/dashboard/analytics/revenue-chart"
import { AdminOverviewStats } from "@/components/dashboard/admin/admin-overview-stats"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { categorySlices, orderSlices, roleSlices } from "@/lib/analytics"
import { harvestDateLabel } from "@/lib/batches"
import { formatBdt } from "@/lib/krishi"
import type { AdminOrderStats, Batch, BatchStatus } from "@/lib/types"

type StatsResponse = { success: boolean; data: AdminOrderStats }
type BatchesResponse = { success: boolean; data: Batch[] }
type AnalyticsResponse = {
  success: boolean
  data: { totalRevenue: number; validCount: number; failedCount: number }
}

const STATUS_LABEL: Record<BatchStatus, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

function statusVariant(status: BatchStatus) {
  if (status === "open") return "default" as const
  if (status === "cancelled") return "destructive" as const
  if (status === "delivered") return "secondary" as const
  return "outline" as const
}

export function AdminOverview() {
  const [stats, setStats] = React.useState<AdminOrderStats | null>(null)
  const [payments, setPayments] = React.useState<AnalyticsResponse["data"] | null>(null)
  const [batches, setBatches] = React.useState<Batch[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    Promise.all([
      apiFetch<StatsResponse>("/api/v1/orders/admin-stats"),
      apiFetch<AnalyticsResponse>("/api/v1/payments/analytics"),
      apiFetch<BatchesResponse>("/api/v1/batches?all=true"),
    ])
      .then(([statsRes, paymentRes, batchesRes]) => {
        if (cancelled) return
        setStats(statsRes.data)
        setPayments(paymentRes.data)
        setBatches(batchesRes.data ?? [])
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Could not load platform analytics."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">Aggregating platform analytics…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center text-sm font-medium text-destructive">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminOverviewStats stats={stats} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <RevenueChart
          data={stats?.monthlyRevenue ?? []}
          title="Platform revenue"
          description="Validated BDT from all harvest pre-orders"
        />
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg">Payment health</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">From the payments aggregation</p>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-4">
              <span className="inline-flex size-10 items-center justify-center rounded-lg bg-success/10 text-success">
                <Landmark className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Valid revenue</p>
                <p className="font-heading text-lg font-semibold text-foreground">
                  {formatBdt(payments?.totalRevenue ?? 0)}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <CircleCheck className="size-5 text-success" aria-hidden="true" />
                <p className="mt-2 font-heading text-xl font-semibold text-foreground">
                  {payments?.validCount ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">Valid payments</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <CircleX className="size-5 text-danger" aria-hidden="true" />
                <p className="mt-2 font-heading text-xl font-semibold text-foreground">
                  {payments?.failedCount ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">Failed / cancelled</p>
              </div>
            </div>
            <Link
              href="/dashboard/admin/transactions"
              className={buttonVariants({ variant: "outline", className: "mt-1 w-full rounded-lg" })}
            >
              Review transactions
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <BreakdownChart
          data={orderSlices(stats?.ordersByStatus ?? [])}
          title="Order funnel"
          description="All platform orders by status"
          unit="orders"
        />
        <BreakdownChart
          data={categorySlices(stats?.batchesByCategory ?? [])}
          title="Batch categories"
          description="Harvests grouped by crop category"
          unit="batches"
        />
        <BreakdownChart
          data={roleSlices(stats?.usersByRole ?? [])}
          title="Account mix"
          description="Buyers, operators and admins"
          unit="users"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle className="font-heading text-lg">Latest harvest batches</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Newest batches across every farm group
              </p>
            </div>
            <Link
              href="/dashboard/admin/batches"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View all
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {batches.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted/20 px-4 py-10 text-center">
                <Boxes className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-foreground">No batches yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Verified operators will publish harvests here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="border-b border-border/70 text-xs tracking-wide text-muted-foreground uppercase">
                    <tr>
                      <th className="pb-2 font-semibold">Batch</th>
                      <th className="pb-2 font-semibold">Harvest</th>
                      <th className="pb-2 font-semibold">Stock</th>
                      <th className="pb-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {batches.slice(0, 5).map((batch) => (
                      <tr key={batch._id}>
                        <td className="py-3">
                          <p className="font-medium text-foreground">{batch.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{batch.farmName}</p>
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {harvestDateLabel(batch.harvestDate)}
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {batch.availableKg}/{batch.totalKg} kg
                        </td>
                        <td className="py-3">
                          <Badge variant={statusVariant(batch.status)}>
                            {STATUS_LABEL[batch.status]}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg">Management</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">Jump into an admin workflow</p>
          </CardHeader>
          <CardContent className="grid gap-3">
            {[
              {
                href: "/dashboard/admin/users",
                label: "Verify operators",
                hint: `${stats?.pendingVerification ?? 0} awaiting review`,
                icon: ShieldCheck,
              },
              {
                href: "/dashboard/admin/crops",
                label: "Manage crops",
                hint: "Master crop catalogue",
                icon: Leaf,
              },
              {
                href: "/dashboard/admin/batches",
                label: "Monitor batches",
                hint: "All harvest activity",
                icon: Boxes,
              },
              {
                href: "/dashboard/admin/transactions",
                label: "Transactions",
                hint: "Payment records",
                icon: ReceiptText,
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground">{item.label}</span>
                    <span className="block text-xs text-muted-foreground">{item.hint}</span>
                  </span>
                  <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </Link>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
