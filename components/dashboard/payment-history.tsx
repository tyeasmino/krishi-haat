"use client"

import * as React from "react"
import { CreditCard, Loader2, ReceiptText, Search, ShieldCheck } from "lucide-react"

import { Pagination } from "@/components/shared/pagination"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { harvestDateLabel } from "@/lib/batches"
import { formatBdt } from "@/lib/krishi"
import type {
  Pagination as PaginationMeta,
  PaymentRecord,
  PaymentStatus,
  PaymentSummary,
} from "@/lib/types"
import { cn } from "@/lib/utils"

type PaymentsResponse = {
  success: boolean
  data: PaymentRecord[]
  pagination?: PaginationMeta
  summary?: PaymentSummary
}
type AnalyticsResponse = {
  success: boolean
  data: { totalRevenue: number; validCount: number; failedCount: number }
}

type Scope = "my" | "admin"

const STATUS_FILTERS: Array<PaymentStatus | "ALL"> = ["ALL", "VALID", "FAILED", "CANCELLED"]

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
  hasPrev: false,
  hasNext: false,
}

function statusTone(status: PaymentStatus) {
  if (status === "VALID") return "default" as const
  if (status === "FAILED") return "destructive" as const
  return "outline" as const
}

export function PaymentHistory({ scope }: { scope: Scope }) {
  const isAdmin = scope === "admin"
  const [payments, setPayments] = React.useState<PaymentRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<PaymentStatus | "ALL">("ALL")
  const [searchInput, setSearchInput] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState<PaginationMeta>(EMPTY_PAGINATION)
  const [summary, setSummary] = React.useState<PaymentSummary | null>(null)
  const [analytics, setAnalytics] = React.useState<AnalyticsResponse["data"] | null>(null)

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    const params = new URLSearchParams({ page: String(page), limit: "12" })
    if (status !== "ALL") params.set("status", status)
    if (search) params.set("search", search)

    apiFetch<PaymentsResponse>(
      `/api/v1/payments/${isAdmin ? "admin/all" : "my"}?${params.toString()}`,
    )
      .then((res) => {
        if (!cancelled) {
          setPayments(res.data ?? [])
          setPagination(res.pagination ?? EMPTY_PAGINATION)
          setSummary(res.summary ?? null)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Failed to load transactions."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [isAdmin, status, search, page])

  React.useEffect(() => {
    if (!isAdmin) return
    let cancelled = false

    apiFetch<AnalyticsResponse>("/api/v1/payments/analytics")
      .then((res) => {
        if (!cancelled) setAnalytics(res.data)
      })
      .catch(() => {
        if (!cancelled) setAnalytics(null)
      })

    return () => {
      cancelled = true
    }
  }, [isAdmin])

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">
            {isAdmin ? "Valid revenue" : "Your payments"}
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
            {formatBdt(analytics?.totalRevenue ?? summary?.totalRevenue ?? 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Valid transactions</p>
          <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
            {analytics?.validCount ?? summary?.validCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Failed / cancelled</p>
          <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
            {analytics?.failedCount ?? summary?.failedCount ?? 0}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setStatus(item)
                setPage(1)
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                status === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-strong bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {item === "ALL" ? "All" : item.charAt(0) + item.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <label className="relative w-full sm:max-w-xs">
          <Search
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search transaction or crop"
            className="h-10 rounded-lg pl-9"
          />
        </label>
      </div>

      {loading ? (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Loading transactions…</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center text-sm font-medium text-destructive">
          {error}
        </div>
      ) : payments.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 text-center">
          <ReceiptText className="size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-5 font-heading text-xl font-semibold text-foreground">
            No transactions found
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
            {pagination.total === 0
              ? "Payments for your pre-orders will appear here once checkout starts."
              : "Try another status filter or search term."}
          </p>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-border/70 bg-muted/40 text-xs tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Transaction</th>
                    <th className="px-5 py-3 font-semibold">Crop</th>
                    {isAdmin && <th className="px-5 py-3 font-semibold">Buyer / Operator</th>}
                    <th className="px-5 py-3 font-semibold">Method</th>
                    <th className="px-5 py-3 font-semibold">Amount</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-muted/30">
                      <td className="px-5 py-4 font-mono text-xs text-foreground">
                        {payment.tranId}
                      </td>
                      <td className="px-5 py-4 font-medium text-foreground">
                        {payment.cropName}
                      </td>
                      {isAdmin && (
                        <td className="px-5 py-4">
                          <p className="text-foreground">{payment.buyerEmail}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {payment.operatorEmail}
                          </p>
                        </td>
                      )}
                      <td className="px-5 py-4 text-muted-foreground">{payment.cardType}</td>
                      <td className="px-5 py-4 font-semibold text-foreground">
                        {formatBdt(payment.amount)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={statusTone(payment.status)}>{payment.status}</Badge>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {harvestDateLabel(payment.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
          <div className="px-5 pb-5">
            <Pagination
              pagination={pagination}
              disabled={loading}
              onPageChange={setPage}
            />
          </div>
        </Card>
      )}

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-4 text-success" aria-hidden="true" />
        <CreditCard className="size-4 text-success" aria-hidden="true" />
        Amounts are validated on the server before a payment is marked VALID.
      </p>
    </div>
  )
}
