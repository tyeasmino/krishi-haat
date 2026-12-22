"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ReceiptText,
  XCircle,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api"
import { formatBdt, formatKg } from "@/lib/krishi"
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  orderStatusTone,
  paymentStatusTone,
} from "@/lib/order-labels"
import type { PaymentReceipt } from "@/lib/types"
import { cn } from "@/lib/utils"

type Result = "success" | "fail" | "cancel"

type ReceiptResponse = { success: boolean; data: PaymentReceipt }

const CONTENT: Record<
  Result,
  { icon: typeof CheckCircle2; title: string; description: string; tone: string }
> = {
  success: {
    icon: CheckCircle2,
    title: "Payment successful",
    description:
      "Your pre-order is confirmed and the harvest batch has been updated. Track it anytime from your dashboard.",
    tone: "text-success bg-success/10",
  },
  fail: {
    icon: XCircle,
    title: "Payment failed",
    description:
      "The transaction was not completed. No kilos were deducted from the batch. You can try again from the batch page.",
    tone: "text-danger bg-danger/10",
  },
  cancel: {
    icon: AlertTriangle,
    title: "Payment cancelled",
    description:
      "You cancelled the checkout. Your order was not confirmed and no payment was captured.",
    tone: "text-warning bg-warning/10",
  },
}

export function PaymentResult({ result }: { result: Result }) {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const tranId = searchParams.get("tranId")
  const error = searchParams.get("error")
  const notice = searchParams.get("notice")

  const [order, setOrder] = React.useState<PaymentReceipt | null>(null)
  const [loading, setLoading] = React.useState(Boolean(tranId || orderId))

  React.useEffect(() => {
    if (!tranId) {
      setLoading(false)
      return
    }
    let cancelled = false

    // Public receipt endpoint: the gateway result pages must work even when the
    // session cookie is not sent after the redirect.
    apiFetch<ReceiptResponse>(`/api/v1/payments/receipt?tranId=${encodeURIComponent(tranId)}`)
      .then((res) => {
        if (!cancelled) setOrder(res.data)
      })
      .catch(() => {
        if (!cancelled) setOrder(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [tranId, orderId])

  const refundPending = notice === "sold_out" || order?.paymentStatus === "refund_pending"
  const { icon: Icon, title, description, tone } = refundPending
    ? {
        icon: AlertTriangle,
        title: "Payment received — harvest sold out",
        description:
          "Another buyer reserved the last kilos just before your payment was validated. Your order is cancelled and the refund is pending; no kilos were deducted from the batch.",
        tone: "text-warning bg-warning/10",
      }
    : CONTENT[result]

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6 lg:py-20">
      <span className={cn("inline-flex size-20 items-center justify-center rounded-full", tone)}>
        <Icon className="size-10" aria-hidden="true" />
      </span>
      <h1 className="mt-8 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 max-w-lg text-base leading-8 text-muted-foreground">{description}</p>

      {error && (
        <p className="mt-5 w-full rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      {loading && (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading your order details…
        </p>
      )}

      {order && (
        <div className="mt-8 w-full rounded-2xl border border-border/70 bg-card p-6 text-left shadow-[0_20px_60px_-38px_var(--shadow-color)]">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-primary uppercase">
            <ReceiptText className="size-4" aria-hidden="true" />
            Order details
          </p>
          <h2 className="mt-3 font-heading text-xl font-semibold text-foreground">
            {order.batchTitle}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{order.farmName}</p>

          <div className="mt-5 grid gap-4 border-t border-border/70 pt-5 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Quantity</p>
              <p className="mt-1 font-semibold text-foreground">{formatKg(order.quantityKg)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Amount paid</p>
              <p className="mt-1 font-semibold text-foreground">{formatBdt(order.totalAmount)}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground">Transaction ID</p>
              <p className="mt-1 break-all font-mono text-xs text-foreground">
                {tranId || order.tranId}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-border/70 pt-5">
            <Badge variant={orderStatusTone(order.status)}>
              {ORDER_STATUS_LABEL[order.status]}
            </Badge>
            <Badge variant={paymentStatusTone(order.paymentStatus)}>
              {PAYMENT_STATUS_LABEL[order.paymentStatus]}
            </Badge>
          </div>
        </div>
      )}

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link href="/batches" className={buttonVariants({ className: "rounded-lg" })}>
          Browse harvests
          <ArrowRight aria-hidden="true" />
        </Link>
        <Link
          href="/dashboard/user/orders"
          className={buttonVariants({ variant: "outline", className: "rounded-lg" })}
        >
          View my orders
        </Link>
      </div>
    </div>
  )
}
