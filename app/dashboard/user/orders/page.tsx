"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CircleAlert, CreditCard, Loader2, PackageSearch } from "lucide-react"
import { toast } from "sonner"

import { SandboxCardHelper } from "@/components/orders/sandbox-card-helper"
import { Pagination } from "@/components/shared/pagination"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { harvestDateLabel } from "@/lib/batches"
import { formatBdt, formatKg } from "@/lib/krishi"
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  orderStatusTone,
  paymentStatusTone,
} from "@/lib/order-labels"
import { paymentErrorMessage, redirectToPayment } from "@/lib/payments"
import type { Order, OrderStatus, Pagination as PaginationMeta } from "@/lib/types"
import { cn } from "@/lib/utils"

type OrdersResponse = {
  success: boolean
  data: Order[]
  pagination?: PaginationMeta
}

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
  hasPrev: false,
  hasNext: false,
}
type OrderResponse = { success: boolean; data: Order; message?: string }

const FILTERS: string[] = [
  "All",
  "Pending",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Cancelled",
  "Failed",
]

const FILTER_VALUE: Record<string, OrderStatus | "All"> = {
  All: "All",
  Pending: "pending",
  Confirmed: "confirmed",
  Dispatched: "dispatched",
  Delivered: "delivered",
  Cancelled: "cancelled",
  Failed: "failed",
}

function OrdersContent() {
  const searchParams = useSearchParams()
  const createdId = searchParams.get("created")
  const initFailed = searchParams.get("payment") === "init-failed"

  const [orders, setOrders] = React.useState<Order[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<OrderStatus | "All">("All")
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState<PaginationMeta>(EMPTY_PAGINATION)
  const [cancelling, setCancelling] = React.useState<string | null>(null)
  const [confirmCancel, setConfirmCancel] = React.useState<Order | null>(null)
  const [paying, setPaying] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    const params = new URLSearchParams({ page: String(page), limit: "12" })
    if (filter !== "All") params.set("status", filter)

    apiFetch<OrdersResponse>(`/api/v1/orders/my?${params.toString()}`)
      .then((res) => {
        if (!cancelled) {
          setOrders(res.data ?? [])
          setPagination(res.pagination ?? EMPTY_PAGINATION)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Failed to load your orders."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [filter, page])

  const visible = orders

  async function confirmCancelOrder() {
    if (!confirmCancel) return
    const order = confirmCancel
    setCancelling(order._id)
    try {
      const res = await apiFetch<OrderResponse>(`/api/v1/orders/${order._id}/cancel`, {
        method: "PATCH",
      })
      setOrders((prev) => prev.map((item) => (item._id === order._id ? res.data : item)))
      toast.success(res.message || "Order cancelled.")
      setConfirmCancel(null)
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to cancel order."))
    } finally {
      setCancelling(null)
    }
  }

  async function payOrder(order: Order) {
    setPaying(order._id)
    try {
      toast.message("Opening secure checkout…")
      await redirectToPayment(order._id, order.buyerName)
    } catch (err) {
      toast.error(paymentErrorMessage(err))
    } finally {
      setPaying(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Buyer workspace</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
            My orders
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track your pre-orders from payment to delivery.
          </p>
        </div>
        <Link
          href="/batches"
          className={buttonVariants({ variant: "outline", className: "w-fit rounded-lg" })}
        >
          Find a harvest
        </Link>
      </div>

      {initFailed && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Your pre-order was saved, but the payment session could not start. Use the
            <strong> Pay now </strong>
            button below to try again.
          </p>
        </div>
      )}

      <SandboxCardHelper />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((label) => {
          const value = FILTER_VALUE[label] ?? "All"
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                setFilter(value)
                setPage(1)
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                filter === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-strong bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Loading your orders…</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center text-sm font-medium text-destructive">
          {error}
        </div>
      ) : visible.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 text-center">
          <PackageSearch className="size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-5 font-heading text-xl font-semibold text-foreground">
            {pagination.total === 0 ? "No pre-orders yet" : "No orders match this filter"}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
            {pagination.total === 0
              ? "Browse open harvests and reserve the kilos you need before the harvest date."
              : "Try another status filter to see the rest of your orders."}
          </p>
          {pagination.total > 0 && (
            <Button
              variant="outline"
              className="mt-6 rounded-lg"
              onClick={() => {
                setFilter("All")
                setPage(1)
              }}
            >
              Show all orders
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-4">
            {visible.map((order) => (
            <Card
              key={order._id}
              className={cn(
                "overflow-hidden transition-shadow",
                createdId === order._id && "border-primary/50 ring-2 ring-primary/15",
              )}
            >
              <CardContent className="flex flex-col gap-5 p-5 sm:flex-row">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image
                    src={order.image}
                    alt={order.batchTitle}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-lg font-semibold text-foreground">
                        {order.batchTitle}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {order.farmName} · Harvest {harvestDateLabel(order.harvestDate)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={orderStatusTone(order.status)}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                      <Badge variant={paymentStatusTone(order.paymentStatus)}>
                        {PAYMENT_STATUS_LABEL[order.paymentStatus]}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <p className="text-muted-foreground">
                      <span className="block text-xs">Quantity</span>
                      <span className="font-semibold text-foreground">{formatKg(order.quantityKg)}</span>
                    </p>
                    <p className="text-muted-foreground">
                      <span className="block text-xs">Total</span>
                      <span className="font-semibold text-foreground">{formatBdt(order.totalAmount)}</span>
                    </p>
                    <p className="text-muted-foreground">
                      <span className="block text-xs">Deliver to</span>
                      <span className="font-semibold text-foreground">{order.deliveryDistrict}</span>
                    </p>
                    <p className="text-muted-foreground">
                      <span className="block text-xs">Transaction</span>
                      <span className="font-mono text-xs text-foreground">{order.tranId}</span>
                    </p>
                  </div>

                  {order.status === "pending" && order.paymentStatus === "unpaid" && (
                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/70 pt-4">
                      <p className="text-xs text-muted-foreground">
                        Complete payment to confirm this pre-order.
                      </p>
                      <div className="ml-auto flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={cancelling === order._id || paying === order._id}
                          onClick={() => setConfirmCancel(order)}
                        >
                          {cancelling === order._id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : null}
                          Cancel order
                        </Button>
                        <Button
                          size="sm"
                          disabled={cancelling === order._id || paying === order._id}
                          onClick={() => payOrder(order)}
                        >
                          {paying === order._id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <CreditCard className="size-4" aria-hidden="true" />
                          )}
                          Pay now
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            ))}
          </div>
          <Pagination
            className="mt-6"
            pagination={pagination}
            disabled={loading}
            onPageChange={setPage}
          />
        </>
      )}

      {confirmCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-order-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 id="cancel-order-title" className="font-heading text-xl font-semibold text-foreground">
              Cancel this pre-order?
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Your unpaid reservation for &ldquo;{confirmCancel.batchTitle}&rdquo; will be released and the kilos returned to the batch. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setConfirmCancel(null)}
                disabled={cancelling === confirmCancel._id}
              >
                Keep order
              </Button>
              <Button
                variant="destructive"
                onClick={confirmCancelOrder}
                disabled={cancelling === confirmCancel._id}
              >
                {cancelling === confirmCancel._id ? <Loader2 className="size-4 animate-spin" /> : null}
                Cancel order
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function UserOrdersPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading" />
        </div>
      }
    >
      <OrdersContent />
    </React.Suspense>
  )
}
