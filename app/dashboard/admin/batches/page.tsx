"use client"

import * as React from "react"
import { Boxes, Loader2, Search } from "lucide-react"

import { Pagination } from "@/components/shared/pagination"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { harvestDateLabel } from "@/lib/batches"
import { formatBdt } from "@/lib/krishi"
import type { Batch, BatchStatus, Pagination as PaginationMeta } from "@/lib/types"

type BatchesResponse = {
  success: boolean
  data: Batch[]
  pagination?: PaginationMeta
}

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 9,
  total: 0,
  totalPages: 1,
  hasPrev: false,
  hasNext: false,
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

export default function AdminBatchesPage() {
  const [batches, setBatches] = React.useState<Batch[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [searchInput, setSearchInput] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<BatchStatus | "All">("All")
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState<PaginationMeta>(EMPTY_PAGINATION)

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

    const params = new URLSearchParams({ all: "true", page: String(page), limit: "9" })
    if (search) params.set("search", search)
    if (status !== "All") params.set("status", status)

    apiFetch<BatchesResponse>(`/api/v1/batches?${params.toString()}`)
      .then((res) => {
        if (!cancelled) {
          setBatches(res.data ?? [])
          setPagination(res.pagination ?? EMPTY_PAGINATION)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Failed to load batches."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, status, page])

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Admin workspace</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          All harvest batches
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Monitor every batch across the platform, including its operator and
          fulfilment status.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="relative block w-full max-w-sm">
            <span className="sr-only">Search batches</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search title, crop or operator district"
              className="h-10 rounded-lg pl-9"
            />
          </label>
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus((value as BatchStatus | "All") ?? "All")
              setPage(1)
            }}
          >
            <SelectTrigger className="h-10 w-44 rounded-lg" aria-label="Filter by status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="All">All statuses</SelectItem>
              {(["open", "dispatched", "delivered", "cancelled"] as const).map((value) => (
                <SelectItem key={value} value={value}>
                  {STATUS_LABEL[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Loading all batches…</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center text-sm font-medium text-destructive">
          {error}
        </div>
      ) : batches.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 text-center">
          <Boxes className="size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-5 font-heading text-xl font-semibold text-foreground">
            No batches yet
          </h2>
          <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
            Harvest batches published by verified operators will appear here.
          </p>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-border/70 bg-muted/40 text-xs tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Batch</th>
                    <th className="px-5 py-3 font-semibold">Operator</th>
                    <th className="px-5 py-3 font-semibold">District</th>
                    <th className="px-5 py-3 font-semibold">Harvest</th>
                    <th className="px-5 py-3 font-semibold">Stock</th>
                    <th className="px-5 py-3 font-semibold">Price</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {batches.map((batch) => (
                    <tr key={batch._id} className="hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <p className="font-medium text-foreground">{batch.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{batch.cropName}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-foreground">{batch.operatorName}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{batch.operatorEmail}</p>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">{batch.district}</td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {harvestDateLabel(batch.harvestDate)}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {batch.availableKg}/{batch.totalKg} kg
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {formatBdt(batch.pricePerKg)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={statusVariant(batch.status)}>
                          {STATUS_LABEL[batch.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
          <div className="px-5 pb-5">
            <Pagination pagination={pagination} disabled={loading} onPageChange={setPage} />
          </div>
        </Card>
      )}
    </div>
  )
}
