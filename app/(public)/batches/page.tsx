"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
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
import { CROP_CATEGORIES, DISTRICTS, type HarvestBatch } from "@/lib/krishi"
import type { Batch, Pagination as PaginationMeta } from "@/lib/types"
import { cn } from "@/lib/utils"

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

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "harvest_soon", label: "Harvest soon" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const

function BatchesContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const urlSearch = searchParams.get("search") ?? ""
  const urlCategory = searchParams.get("category") ?? "All"
  const urlDistrict = searchParams.get("district") ?? "All"
  const urlSort = searchParams.get("sort") ?? "newest"
  const urlPage = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1)

  const [batches, setBatches] = React.useState<HarvestBatch[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchInput, setSearchInput] = React.useState(urlSearch)
  const [pagination, setPagination] = React.useState<PaginationMeta>(EMPTY_PAGINATION)

  // Keep the search box in sync when browser Back/Forward changes the URL.
  const [prevUrlSearch, setPrevUrlSearch] = React.useState(urlSearch)
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch)
    setSearchInput(urlSearch)
  }

  // Debounce typing before updating the URL so filters stay shareable.
  React.useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === urlSearch) return
    const timer = window.setTimeout(() => {
      updateParams({ search: trimmed, page: "1" })
    }, 300)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, urlSearch])

  function updateParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === "All" || (key === "page" && value === "1") || (key === "sort" && value === "newest")) {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }
    const qs = next.toString()
    router.push(qs ? `/batches?${qs}` : "/batches", { scroll: false })
  }

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    const params = new URLSearchParams({
      status: "open",
      page: String(urlPage),
      limit: "9",
      sort: urlSort,
    })
    if (urlSearch) params.set("search", urlSearch)
    if (urlCategory !== "All") params.set("category", urlCategory)
    if (urlDistrict !== "All") params.set("district", urlDistrict)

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
  }, [urlSearch, urlCategory, urlDistrict, urlSort, urlPage])

  const hasFilters = Boolean(urlSearch || urlCategory !== "All" || urlDistrict !== "All")

  function clearFilters() {
    setSearchInput("")
    updateParams({ search: null, category: null, district: null, sort: null, page: null })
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

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={urlCategory}
                onValueChange={(value) => updateParams({ category: value ?? "All", page: "1" })}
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
                value={urlDistrict}
                onValueChange={(value) => updateParams({ district: value ?? "All", page: "1" })}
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

              <Select
                value={urlSort}
                onValueChange={(value) => updateParams({ sort: value ?? "newest", page: "1" })}
              >
                <SelectTrigger
                  className="h-11 min-w-0 flex-1 rounded-lg px-3 sm:min-w-44"
                  aria-label="Sort batches"
                >
                  <SelectValue placeholder="Newest first">
                    {(value) =>
                      SORT_OPTIONS.find((o) => o.value === value)?.label ?? "Newest first"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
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
              disabled={!hasFilters && urlSort === "newest"}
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
              onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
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

export default function BatchesPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-[60dvh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading batches" />
        </div>
      }
    >
      <BatchesContent />
    </React.Suspense>
  )
}
