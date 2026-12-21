"use client"

import {
  ArrowUpRight,
  Boxes,
  ClipboardList,
  Leaf,
  Receipt,
  Sprout,
  Truck,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const ICONS: Record<string, LucideIcon> = {
  boxes: Boxes,
  clipboard: ClipboardList,
  leaf: Leaf,
  receipt: Receipt,
  sprout: Sprout,
  truck: Truck,
  users: UsersRound,
  wallet: WalletCards,
}

type Tone = "primary" | "success" | "warning" | "info"

const TONES: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning",
  info: "bg-info/10 text-info",
}

export function DashboardStatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  trend,
}: {
  label: string
  value: string
  hint?: string
  icon: keyof typeof ICONS
  tone?: Tone
  trend?: string
}) {
  const Icon = ICONS[icon] ?? Leaf

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-[0_10px_30px_-24px_var(--shadow-color)] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-26px_var(--shadow-color)]">
      <div className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-full bg-primary/5 blur-2xl transition-colors group-hover:bg-primary/10" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
          <p className="mt-2 truncate font-heading text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {(hint || trend) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
              {trend && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-success/10 px-1.5 py-0.5 text-[10px] font-semibold text-success">
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                  {trend}
                </span>
              )}
            </div>
          )}
        </div>
        <span
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-xl",
            TONES[tone],
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}
