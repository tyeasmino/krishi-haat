"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { BreakdownSlice } from "@/lib/types"
import { cn } from "@/lib/utils"

const FALLBACK_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function BreakdownChart({
  data,
  title,
  description,
  unit = "total",
}: {
  data: BreakdownSlice[]
  title: string
  description?: string
  unit?: string
}) {
  const slices = data.filter((slice) => slice.count > 0)
  const total = slices.reduce((sum, slice) => sum + slice.count, 0)

  let offset = 0
  const stops = slices.map((slice, index) => {
    const start = offset
    const end = offset + (slice.count / total) * 100
    offset = end
    const color = slice.color || FALLBACK_COLORS[index % FALLBACK_COLORS.length]
    return `${color} ${start}% ${end}%`
  })

  const gradient = total > 0 ? `conic-gradient(${stops.join(", ")})` : "var(--muted)"

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-heading text-lg">{title}</CardTitle>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <div
            className="relative flex size-32 shrink-0 items-center justify-center rounded-full"
            style={{ background: gradient }}
            role="img"
            aria-label={`${title}: ${total} ${unit}`}
          >
            <div className="flex size-24 flex-col items-center justify-center rounded-full bg-card">
              <span className="font-heading text-2xl font-semibold text-foreground">{total}</span>
              <span className="text-[10px] text-muted-foreground uppercase">{unit}</span>
            </div>
          </div>
          <ul className="w-full space-y-2.5">
            {slices.length === 0 && (
              <li className="text-sm text-muted-foreground">Nothing to show yet.</li>
            )}
            {slices.map((slice) => (
              <li key={slice.label} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                  <span
                    className={cn("size-2.5 shrink-0 rounded-full")}
                    style={{ backgroundColor: slice.color || "var(--chart-1)" }}
                  />
                  <span className="truncate">{slice.label}</span>
                </span>
                <span className="font-semibold text-foreground">{slice.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
