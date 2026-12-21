"use client"

import { ChartNoAxesCombined } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatBdt } from "@/lib/krishi"
import type { MonthlyPoint } from "@/lib/types"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function monthLabel(value: string) {
  const month = Number(value.slice(5, 7))
  return MONTHS[month - 1] ?? value.slice(5)
}

export function RevenueChart({
  data,
  title = "Revenue trend",
  description = "Validated payments over the last 12 months",
}: {
  data: MonthlyPoint[]
  title?: string
  description?: string
}) {
  const total = data.reduce((sum, point) => sum + point.revenue, 0)
  const max = Math.max(1, ...data.map((point) => point.revenue))
  const points = [...data].sort((a, b) => a.month.localeCompare(b.month))

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div>
          <CardTitle className="font-heading text-lg">{title}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="font-heading text-xl font-semibold text-foreground">{formatBdt(total)}</p>
        </div>
      </CardHeader>
      <CardContent>
        {points.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted/20 text-center">
            <ChartNoAxesCombined className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-foreground">No revenue data yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Confirmed payments will appear here month by month.
            </p>
          </div>
        ) : (
          <div className="relative h-52 pt-2" role="img" aria-label={`${title}: ${formatBdt(total)} total`}>
            <div className="absolute inset-x-0 top-2 bottom-7 flex flex-col justify-between" aria-hidden="true">
              {[0, 1, 2, 3].map((line) => (
                <div key={line} className="border-t border-dashed border-border/70" />
              ))}
            </div>
            <div className="relative flex h-full items-end gap-1.5 sm:gap-2.5">
              {points.map((point) => {
                const height = Math.max(3, Math.round((point.revenue / max) * 100))
                return (
                  <div key={point.month} className="group flex h-full min-w-0 flex-1 flex-col justify-end">
                    <div className="relative flex flex-1 items-end">
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-primary/45 to-primary transition-all duration-200 group-hover:from-primary/70 group-hover:to-primary"
                        style={{ height: `${height}%` }}
                        title={`${point.month}: ${formatBdt(point.revenue)} from ${point.orders} order${point.orders === 1 ? "" : "s"}`}
                      />
                    </div>
                    <span className="mt-2 truncate text-center text-[10px] font-medium text-muted-foreground">
                      {monthLabel(point.month)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
