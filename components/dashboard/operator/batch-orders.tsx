"use client"

import * as React from "react"
import { Loader2, ReceiptText } from "lucide-react"

import { Pagination } from "@/components/shared/pagination"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { formatBdt, formatKg } from "@/lib/krishi"
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  orderStatusTone,
  paymentStatusTone,
} from "@/lib/order-labels"
import type {
  BatchOrderSummary,
  Order,
  Pagination as PaginationMeta,
} from "@/lib/types"

type OrdersResponse = {
  success: boolean
  data: Order[]
  pagination?: PaginationMeta
}
type SummaryResponse = { success: boolean; data: BatchOrderSummary }

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
  hasPrev: false,
  hasNext: false,
}

export function BatchOrders({ batchId }: { batchId: string }) {
  const [orders, setOrders] = React.useState<Order[]>([])
  const [summary, setSummary] = React.useState<BatchOrderSummary | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState<PaginationMeta>(EMPTY_PAGINATION)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    Promise.all([
      apiFetch<OrdersResponse>(
        `/api/v1/batches/${batchId}/orders?page=${page}&limit=12`,
      ),
      apiFetch<SummaryResponse>(`/api/v1/batches/${batchId}/order-summary`),
    ])
      .then(([ordersRes, summaryRes]) => {
        if (cancelled) return
        setOrders(ordersRes.data ?? [])
        setPagination(ordersRes.pagination ?? EMPTY_PAGINATION)
        setSummary(summaryRes.data)
      })
      .catch((err) => {
        if (cancelled) return
        setError(getApiErrorMessage(err, "Failed to load batch orders."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [batchId, page])

  if (loading) {
    return (
      <Card>
        <CardContent className="flex min-h-48 items-center justify-center">
          <Loader2 className="size-7 animate-spin text-primary" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6 text-sm font-medium text-destructive">{error}</CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Buyer list &amp; batch summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-xs text-muted-foreground">Total orders</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {summary?.totalOrders ?? 0}
            </p>
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-xs text-muted-foreground">Kg sold</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {formatKg(summary?.totalKgSold ?? 0)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-xs text-muted-foreground">Kg left</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {formatKg(summary?.kgLeft ?? 0)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-xs text-muted-foreground">Revenue</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {formatBdt(summary?.revenue ?? 0)}
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong px-6 py-14 text-center">
            <ReceiptText className="size-9 text-muted-foreground" aria-hidden="true" />
            <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
              No pre-orders yet
            </h3>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
              Buyer details will appear here once someone reserves kilos from this batch.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border/70">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead className="border-b border-border/70 bg-muted/40 text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Buyer</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Delivery</th>
                  <th className="px-4 py-3 font-semibold">Kg</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-4 py-4 font-medium text-foreground">{order.buyerName}</td>
                    <td className="px-4 py-4 text-muted-foreground">{order.buyerPhone}</td>
                    <td className="px-4 py-4">
                      <p className="text-foreground">{order.deliveryDistrict}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{order.deliveryAddress}</p>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">{formatKg(order.quantityKg)}</td>
                    <td className="px-4 py-4 text-muted-foreground">{formatBdt(order.totalAmount)}</td>
                    <td className="px-4 py-4">
                      <Badge variant={orderStatusTone(order.status)}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={paymentStatusTone(order.paymentStatus)}>
                        {PAYMENT_STATUS_LABEL[order.paymentStatus]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={pagination} disabled={loading} onPageChange={setPage} />
      </CardContent>
    </Card>
  )
}
