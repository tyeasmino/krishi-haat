"use client"

import { useAuth } from "@/components/providers/auth-provider"
import { RoleBadge, UserAvatar } from "@/components/layout/user-menu"

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
        Profile settings
      </h1>
      <p className="mt-2 text-muted-foreground">
        Your KrishiHaat account details and role.
      </p>
      <div className="mt-8 rounded-2xl border border-border/70 bg-card p-6 sm:p-8">
        <div className="flex items-center gap-4">
          {user && <UserAvatar user={user} className="size-16 text-lg" />}
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-xl font-semibold text-foreground">
              {user?.name}
            </p>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>
          {user && <RoleBadge role={user.role} />}
        </div>
        <dl className="mt-8 grid gap-5 border-t border-border/70 pt-6 sm:grid-cols-2">
          {[
            ["Phone", user?.phone || "—"],
            ["District", user?.district || "—"],
            ["Address", user?.address || "—"],
            ["Farm / group", user?.farmName || "—"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-sm text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
