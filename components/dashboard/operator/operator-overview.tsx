"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Boxes, Loader2, PlusCircle, TrendingUp } from "lucide-react"

import { BreakdownChart } from "@/components/dashboard/analytics/breakdown-chart"
import { RevenueChart } from "@/components/dashboard/analytics/revenue-chart"
import { OperatorOverviewStats } from "@/components/dashboard/operator/operator-overview-stats"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { batchSlices } from "@/lib/analytics"
import { harvestDateLabel } from "@/lib/batches"
import { formatBdt, formatKg } from "@/lib/krishi"
import type { Batch, BatchStatus, OperatorStats } from "@/lib/types"

type StatsResponse = { success: boolean; data: OperatorStats }
type BatchesResponse = { success: boolean; data: Batch[] }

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

export function OperatorOverview() {
  const [stats, setStats] = React.useState<OperatorStats | null>(null)
  const [batches, setBatches] = React.useState<Batch[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    Promise.all([
      apiFetch<StatsResponse>("/api/v1/orders/operator-stats"),
      apiFetch<BatchesResponse>("/api/v1/batches/my"),
    ])
      .then(([statsRes, batchesRes]) => {
        if (cancelled) return
        setStats(statsRes.data)
        setBatches(batchesRes.data ?? [])
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Could not load your overview."))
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
        <p className="mt-4 text-sm text-muted-foreground">Preparing your operator overview…</p>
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
      <OperatorOverviewStats stats={stats} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <RevenueChart
          data={stats?.monthlyRevenue ?? []}
          title="Revenue trend"
          description="Monthly revenue from your confirmed harvests"
        />
        <BreakdownChart
          data={batchSlices(stats?.batchesByStatus ?? [])}
          title="Batch pipeline"
          description="Your harvest batches by fulfilment stage"
          unit="batches"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle className="font-heading text-lg">Top performing batches</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Ranked by validated revenue from MongoDB aggregation
              </p>
            </div>
            <TrendingUp className="size-5 text-success" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {(stats?.topBatches ?? []).length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted/20 px-4 py-10 text-center">
                <Boxes className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-foreground">No sales data yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Confirmed pre-orders will highlight your best batches here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {stats?.topBatches.map((batch) => (
                  <li key={batch.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image src={batch.image} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{batch.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {batch.orders} orders · {formatKg(batch.kgSold)} sold
                      </p>
                    </div>
                    <span className="shrink-0 font-heading text-base font-semibold text-foreground">
                      {formatBdt(batch.revenue)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle className="font-heading text-lg">Latest harvests</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">A quick look at your batches</p>
            </div>
            <Link
              href="/dashboard/operator/my-batches"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Manage
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {batches.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted/20 px-4 py-10 text-center">
                <Boxes className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-foreground">No batches published</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Once verified, publish your first harvest batch.
                </p>
                <Link
                  href="/dashboard/operator/add-batch"
                  className={buttonVariants({ size: "sm", className: "mt-5 rounded-lg" })}
                >
                  <PlusCircle className="size-4" aria-hidden="true" />
                  Add a batch
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {batches.slice(0, 4).map((batch) => (
                  <li key={batch._id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{batch.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {harvestDateLabel(batch.harvestDate)} · {batch.availableKg}/{batch.totalKg} kg left
                      </p>
                    </div>
                    <Badge variant={statusVariant(batch.status)}>{STATUS_LABEL[batch.status]}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
