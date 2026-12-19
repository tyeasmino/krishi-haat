"use client"

import { usePathname } from "next/navigation"
import { ShieldAlert } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"

export function OperatorVerificationBanner() {
  const { user } = useAuth()
  const pathname = usePathname()

  // The main operator overview shows a larger pending-approval card.
  if (pathname === "/dashboard/operator") return null
  if (user?.role !== "operator" || user.isVerified) return null

  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3.5 text-sm text-foreground"
    >
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-warning/15 text-warning">
        <ShieldAlert className="size-4" aria-hidden="true" />
      </span>
      <div>
        <p className="font-semibold">Your account is waiting for admin verification.</p>
        <p className="mt-1 text-muted-foreground">
          You can explore your dashboard now, but you can create batches after you are verified.
        </p>
      </div>
    </div>
  )
}
