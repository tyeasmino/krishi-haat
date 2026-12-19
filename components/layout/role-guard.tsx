"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { getDashboardPath, useAuth, type UserRole } from "@/components/providers/auth-provider"

export function RoleGuard({
  requiredRole,
  children,
}: {
  requiredRole: UserRole
  children: React.ReactNode
}) {
  const { user, isPending } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  React.useEffect(() => {
    if (isPending) return
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    if (user.role !== requiredRole) {
      router.replace(getDashboardPath(user.role))
    }
  }, [isPending, user, requiredRole, pathname, router])

  if (isPending || !user || user.role !== requiredRole) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading" />
      </div>
    )
  }

  return <>{children}</>
}
