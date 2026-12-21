"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { Pagination as PaginationMeta } from "@/lib/types"
import { cn } from "@/lib/utils"

function pageNumbers(current: number, total: number) {
  const pages = new Set<number>([1, total, current - 1, current, current + 1])
  const visible = Array.from(pages)
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)

  const result: Array<number | "ellipsis"> = []
  visible.forEach((page, index) => {
    if (index > 0 && page - visible[index - 1] > 1) result.push("ellipsis")
    result.push(page)
  })
  return result
}

export function Pagination({
  pagination,
  onPageChange,
  disabled = false,
  className,
}: {
  pagination: PaginationMeta
  onPageChange: (page: number) => void
  disabled?: boolean
  className?: string
}) {
  if (pagination.total === 0) return null

  const start = (pagination.page - 1) * pagination.limit + 1
  const end = Math.min(pagination.page * pagination.limit, pagination.total)

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-5 sm:flex-row",
        className,
      )}
    >
      <p className="text-xs text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{start}</span>–
        <span className="font-semibold text-foreground">{end}</span> of{" "}
        <span className="font-semibold text-foreground">{pagination.total}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9 rounded-lg"
          aria-label="Previous page"
          disabled={disabled || pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>

        {pageNumbers(pagination.page, pagination.totalPages).map((page, index) =>
          page === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1.5 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <Button
              key={page}
              type="button"
              size="icon"
              variant={page === pagination.page ? "default" : "ghost"}
              className="size-9 rounded-lg text-xs font-semibold"
              aria-label={`Page ${page}`}
              aria-current={page === pagination.page ? "page" : undefined}
              disabled={disabled}
              onClick={() => onPageChange(page)}
            >
              {page}
            </Button>
          ),
        )}

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9 rounded-lg"
          aria-label="Next page"
          disabled={disabled || pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}
