"use client"

import * as React from "react"
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react"

import { BatchCard } from "@/components/shared/batch-card"
import { Pagination } from "@/components/shared/pagination"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { toHarvestBatches } from "@/lib/batches"
import {
  CROP_CATEGORIES,
  DISTRICTS,
  type CropCategory,
  type HarvestBatch,
} from "@/lib/krishi"
import type { Batch, Pagination as PaginationMeta } from "@/lib/types"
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

export default function BatchesPage() {
  const [batches, setBatches] = React.useState<HarvestBatch[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchInput, setSearchInput] = React.useState("")
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<CropCategory | "All">("All")
  const [district, setDistrict] = React.useState("All")
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState<PaginationMeta>(EMPTY_PAGINATION)

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(searchInput.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    const params = new URLSearchParams({
      status: "open",
      page: String(page),
      limit: "12",
    })
    if (query) params.set("search", query)
    if (category !== "All") params.set("category", category)
    if (district !== "All") params.set("district", district)

    apiFetch<BatchesResponse>(`/api/v1/batches?${params.toString()}`)
      .then((res) => {
        if (!cancelled) {
          setBatches(toHarvestBatches(res.data ?? []))
          setPagination(res.pagination ?? EMPTY_PAGINATION)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setBatches([])
          setPagination(EMPTY_PAGINATION)
          console.error(getApiErrorMessage(error, "Failed to load batches."))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [query, category, district, page])

  const hasFilters = Boolean(query || category !== "All" || district !== "All")

  function clearFilters() {
    setSearchInput("")
    setQuery("")
    setCategory("All")
    setDistrict("All")
    setPage(1)
  }

  return (
    <div className="bg-muted/30">
      <div className="border-b border-border/70 bg-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="Explore harvests"
            title="Open harvest batches"
            description="Reserve produce directly from verified farmer groups. Quantities update after every validated payment."
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_10px_30px_-24px_var(--shadow-color)] sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Search batches</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search crop, farm or district…"
                className="h-11 pl-10"
              />
            </label>

            <div className="flex items-center gap-2">
              <Select
                value={category}
                onValueChange={(value) => {
                  setCategory((value as CropCategory | "All") ?? "All")
                  setPage(1)
                }}
              >
                <SelectTrigger
                  className="h-11 min-w-0 flex-1 rounded-lg px-3 sm:min-w-40"
                  aria-label="Filter by category"
                >
                  <SelectValue placeholder="All categories">
                    {(value) => {
                      const name = String(value ?? "All")
                      if (name === "All") return "All categories"
                      const found = CROP_CATEGORIES.find((c) => c.name === name)
                      return found ? `${found.icon} ${found.name}` : name
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="All">All categories</SelectItem>
                  {CROP_CATEGORIES.map((c) => (
                    <SelectItem key={c.name} value={c.name}>
                      {c.icon} {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={district}
                onValueChange={(value) => {
                  setDistrict(value ?? "All")
                  setPage(1)
                }}
              >
                <SelectTrigger
                  className="h-11 min-w-0 flex-1 rounded-lg px-3 sm:min-w-40"
                  aria-label="Filter by district"
                >
                  <SelectValue placeholder="All districts">
                    {(value) => {
                      const name = String(value ?? "All")
                      return name === "All" ? "All districts" : name
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="All">All districts</SelectItem>
                  {DISTRICTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              <span>
                <span className="font-semibold text-foreground">{pagination.total}</span>{" "}
                {pagination.total === 1 ? "batch" : "batches"} found
              </span>
            </p>
            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasFilters}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-muted-foreground disabled:opacity-50",
              )}
            >
              <X aria-hidden="true" />
              Clear filters
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 py-20">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="mt-4 text-sm text-muted-foreground">Loading harvest batches…</p>
          </div>
        ) : batches.length > 0 ? (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch) => (
                <BatchCard key={batch.id} batch={batch} />
              ))}
            </div>
            <Pagination
              className="mt-8"
              pagination={pagination}
              disabled={loading}
              onPageChange={setPage}
            />
          </>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 py-20 text-center">
            <span className="text-4xl" aria-hidden="true">🧺</span>
            <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
              {hasFilters ? "No batches match your filters" : "No open batches yet"}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
              {hasFilters
                ? "Try another crop category, district, or search term. New batches are added as farmer groups open pre-orders."
                : "Verified operators will publish harvest batches here soon. Check back after crops and operators are set up."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className={buttonVariants({ className: "mt-6 rounded-lg" })}
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
