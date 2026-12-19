"use client"

import Link from "next/link"
import { ArrowRight, Clock3, ShieldCheck, Sprout } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function OperatorPendingCard() {
  const { user } = useAuth()

  if (user?.role !== "operator" || user.isVerified) return null

  const name = user.name?.split(" ")[0] || "Operator"

  return (
    <div className="relative overflow-hidden rounded-2xl border border-warning/30 bg-gradient-to-br from-warning/10 via-card to-card p-6 shadow-[0_20px_60px_-34px_var(--shadow-color)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-warning/10 blur-2xl"
      />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-warning/15 text-warning ring-1 ring-warning/20">
          <Clock3 className="size-7" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-warning/25 bg-background/70 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-warning uppercase">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Verification pending
          </div>

          <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
            Welcome, {name}. Your operator account is under review.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
            An admin needs to verify your farm/group profile before you can publish
            harvest batches. You can complete your profile and explore the dashboard
            while you wait. Once approved, you will be able to create and manage
            batches.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-border/70 bg-background/70 px-3 py-2 text-sm text-muted-foreground">
              <Sprout className="size-4 text-primary" aria-hidden="true" />
              <span>
                Status: <span className="font-semibold text-foreground">Waiting for admin approval</span>
              </span>
            </div>
            <Link
              href="/dashboard/profile"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Review profile
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
