import { ORDER_STATUS_LABEL } from "@/lib/order-labels"
import type { BatchStatus, BreakdownSlice, OrderStatus } from "@/lib/types"

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "var(--chart-2)",
  confirmed: "var(--chart-1)",
  dispatched: "var(--chart-3)",
  delivered: "var(--success)",
  failed: "var(--chart-4)",
  cancelled: "var(--muted-foreground)",
}

export const BATCH_STATUS_LABEL: Record<BatchStatus, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

export const BATCH_STATUS_COLORS: Record<BatchStatus, string> = {
  open: "var(--chart-1)",
  dispatched: "var(--chart-3)",
  delivered: "var(--success)",
  cancelled: "var(--muted-foreground)",
}

export function orderSlices(
  rows: Array<{ status?: string; count: number }>,
): BreakdownSlice[] {
  return rows.map((row) => {
    const status = (row.status ?? "pending") as OrderStatus
    return {
      label: ORDER_STATUS_LABEL[status] ?? status,
      count: row.count,
      color: ORDER_STATUS_COLORS[status] ?? "var(--chart-2)",
    }
  })
}

export function batchSlices(
  rows: Array<{ status?: string; count: number }>,
): BreakdownSlice[] {
  return rows.map((row) => {
    const status = (row.status ?? "open") as BatchStatus
    return {
      label: BATCH_STATUS_LABEL[status] ?? status,
      count: row.count,
      color: BATCH_STATUS_COLORS[status] ?? "var(--chart-1)",
    }
  })
}

const CATEGORY_PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function categorySlices(
  rows: Array<{ category?: string; count: number }>,
): BreakdownSlice[] {
  return rows.map((row, index) => ({
    label: row.category ?? "Other",
    count: row.count,
    color: CATEGORY_PALETTE[index % CATEGORY_PALETTE.length],
  }))
}

export function roleSlices(
  rows: Array<{ role?: string; count: number }>,
): BreakdownSlice[] {
  return rows.map((row, index) => ({
    label: row.role === "user" ? "Buyers" : row.role === "operator" ? "Operators" : "Admins",
    count: row.count,
    color: CATEGORY_PALETTE[index % CATEGORY_PALETTE.length],
  }))
}
