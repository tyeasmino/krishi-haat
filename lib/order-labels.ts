import type { OrderPaymentStatus, OrderStatus } from "@/lib/types"

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  failed: "Failed",
  cancelled: "Cancelled",
}

export const PAYMENT_STATUS_LABEL: Record<OrderPaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund Pending",
}

export type BadgeTone = "default" | "secondary" | "destructive" | "outline"

export function orderStatusTone(status: OrderStatus): BadgeTone {
  if (status === "confirmed" || status === "delivered") return "default"
  if (status === "dispatched") return "secondary"
  if (status === "failed" || status === "cancelled") return "destructive"
  return "outline"
}

export function paymentStatusTone(status: OrderPaymentStatus): BadgeTone {
  if (status === "paid") return "default"
  if (status === "refund_pending") return "destructive"
  return "outline"
}
