"use client"

import * as React from "react"
import Link from "next/link"
import { Boxes, Loader2, PlusCircle, Search } from "lucide-react"

import { Pagination } from "@/components/shared/pagination"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { harvestDateLabel } from "@/lib/batches"
import { formatBdt } from "@/lib/krishi"
import type { Batch, BatchStatus, Pagination as PaginationMeta } from "@/lib/types"
import { cn } from "@/lib/utils"

type BatchesResponse = {
  success: boolean
  data: Batch[]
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

export default function MyBatchesPage() {
  const [batches, setBatches] = React.useState<Batch[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [searchInput, setSearchInput] = React.useState("")
  const [search, setSearch] = React.useState("")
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

    const params = new URLSearchParams({ page: String(page), limit: "12" })
    if (search) params.set("search", search)

    apiFetch<BatchesResponse>(`/api/v1/batches/my?${params.toString()}`)
      .then((res) => {
        if (!cancelled) {
          setBatches(res.data ?? [])
          setPagination(res.pagination ?? EMPTY_PAGINATION)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Failed to load your batches."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, page])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Operator workspace</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
            My batches
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track pre-order progress and move batches from open to dispatched,
            delivered or cancelled.
          </p>
        </div>
        <Link
          href="/dashboard/operator/add-batch"
          className={buttonVariants({ className: "w-fit rounded-lg" })}
        >
          <PlusCircle aria-hidden="true" />
          Add a batch
        </Link>
      </div>

      <label className="relative block max-w-sm">
        <span className="sr-only">Search your batches</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search title, crop or district"
          className="h-10 rounded-lg pl-9"
        />
      </label>

      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Loading your batches…</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button
            variant="outline"
            className="mt-5 rounded-lg"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        </div>
      ) : batches.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 text-center">
          <Boxes className="size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-5 font-heading text-xl font-semibold text-foreground">
            No batches yet
          </h2>
          <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
            Once your operator account is verified, publish your first harvest batch
            from an active crop.
          </p>
          <Link
            href="/dashboard/operator/add-batch"
            className={buttonVariants({ className: "mt-6 rounded-lg" })}
          >
            Publish a batch
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {batches.map((batch) => (
            <Card key={batch._id} className="overflow-hidden">
              <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-lg font-semibold text-foreground">
                      {batch.title}
                    </h2>
                    <Badge variant={statusVariant(batch.status)}>
                      {STATUS_LABEL[batch.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {batch.cropName} · {batch.district} · Harvest {harvestDateLabel(batch.harvestDate)}
                  </p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {formatBdt(batch.pricePerKg)}/kg
                    <span className="ml-2 font-normal text-muted-foreground">
                      {batch.totalKg - batch.availableKg}/{batch.totalKg} kg sold
                    </span>
                  </p>
                </div>

                <Link
                  href={`/dashboard/operator/my-batches/${batch._id}`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-fit rounded-lg")}
                >
                  View orders / manage
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Pagination
        className="mt-6"
        pagination={pagination}
        disabled={loading}
        onPageChange={setPage}
      />
    </div>
  )
}
