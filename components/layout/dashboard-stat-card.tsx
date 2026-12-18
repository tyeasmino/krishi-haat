"use client"

import {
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

export function DashboardStatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string
  hint?: string
  icon: keyof typeof ICONS
}) {
  const Icon = ICONS[icon]
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-[0_10px_30px_-24px_var(--shadow-color)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}
