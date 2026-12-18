"use client"

import Link from "next/link"
import { ShieldAlert } from "lucide-react"

import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"
import { useAuth } from "@/components/providers/auth-provider"
import { buttonVariants } from "@/components/ui/button"

export default function AddBatchPage() {
  const { user } = useAuth()

  if (user?.role === "operator" && !user.isVerified) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-warning/30 bg-card p-8 shadow-[0_20px_60px_-34px_var(--shadow-color)]">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-warning/12 text-warning">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-warning uppercase">
              Verification required
            </p>
            <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
              Add Batch is locked for now
            </h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Your operator account is waiting for admin verification. You can create
              batches after you are verified.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard/operator"
                className={buttonVariants({ className: "rounded-lg" })}
              >
                Back to overview
              </Link>
              <Link
                href="/dashboard/profile"
                className={buttonVariants({ variant: "outline", className: "rounded-lg" })}
              >
                View profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <DashboardPlaceholder
      title="Add a harvest batch"
      description="Publish a crop, expected harvest date, total kilos, price per kg, minimum order and delivery charge."
      action={{ href: "/dashboard/operator/my-batches", label: "View my batches" }}
    />
  )
}
