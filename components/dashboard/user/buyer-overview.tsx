"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ClipboardList, Loader2, ReceiptText, ShoppingBasket } from "lucide-react"

import { BreakdownChart } from "@/components/dashboard/analytics/breakdown-chart"
import { RevenueChart } from "@/components/dashboard/analytics/revenue-chart"
import { BuyerOverviewStats } from "@/components/dashboard/user/buyer-overview-stats"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { orderSlices } from "@/lib/analytics"
import { formatBdt, formatKg } from "@/lib/krishi"
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL, orderStatusTone } from "@/lib/order-labels"
import type { BuyerStats, Order } from "@/lib/types"

type StatsResponse = { success: boolean; data: BuyerStats }
type OrdersResponse = { success: boolean; data: Order[] }

export function BuyerOverview() {
  const [stats, setStats] = React.useState<BuyerStats | null>(null)
  const [orders, setOrders] = React.useState<Order[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    Promise.all([
      apiFetch<StatsResponse>("/api/v1/orders/my/stats"),
      apiFetch<OrdersResponse>("/api/v1/orders/my"),
    ])
      .then(([statsRes, ordersRes]) => {
        if (cancelled) return
        setStats(statsRes.data)
        setOrders(ordersRes.data ?? [])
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
        <p className="mt-4 text-sm text-muted-foreground">Preparing your buyer overview…</p>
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
      <BuyerOverviewStats stats={stats} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <RevenueChart
          data={stats?.monthlySpend ?? []}
          title="Your spending"
          description="Monthly spend on confirmed pre-orders"
        />
        <BreakdownChart
          data={orderSlices(stats?.statusBreakdown ?? [])}
          title="Order health"
          description="Your pre-orders by current status"
          unit="orders"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle className="font-heading text-lg">Recent pre-orders</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Your latest three harvest reservations
              </p>
            </div>
            <Link
              href="/dashboard/user/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View all
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted/20 px-4 py-10 text-center">
                <ShoppingBasket className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-foreground">No pre-orders yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Find a harvest you love and reserve your kilos.
                </p>
                <Link
                  href="/batches"
                  className={buttonVariants({ size: "sm", className: "mt-5 rounded-lg" })}
                >
                  Browse harvests
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {orders.slice(0, 3).map((order) => (
                  <li key={order._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image src={order.image} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{order.batchTitle}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatKg(order.quantityKg)} · {formatBdt(order.totalAmount)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge variant={orderStatusTone(order.status)}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {PAYMENT_STATUS_LABEL[order.paymentStatus]}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg">Quick actions</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Everything you need to manage your harvests
            </p>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Link
              href="/batches"
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShoppingBasket className="size-4" aria-hidden="true" />
              </span>
              <span className="flex-1 text-sm font-medium text-foreground">Browse open harvests</span>
              <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/user/orders"
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-success/10 text-success">
                <ClipboardList className="size-4" aria-hidden="true" />
              </span>
              <span className="flex-1 text-sm font-medium text-foreground">Track my pre-orders</span>
              <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/user/payments"
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-warning/15 text-warning">
                <ReceiptText className="size-4" aria-hidden="true" />
              </span>
              <span className="flex-1 text-sm font-medium text-foreground">Payment history</span>
              <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
