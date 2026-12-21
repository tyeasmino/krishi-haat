"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Leaf,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  Receipt,
  Settings,
  ShieldCheck,
  Sprout,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react"

import { Logo } from "@/components/layout/logo"
import {
  RoleBadge,
  UserAvatar,
} from "@/components/layout/user-menu"
import {
  getDashboardPath,
  useAuth,
  type UserRole,
} from "@/components/providers/auth-provider"
import { buttonVariants } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { cn } from "@/lib/utils"

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My orders", icon: ClipboardList },
    { href: "/dashboard/user/payments", label: "Payment history", icon: Receipt },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/operator/add-batch", label: "Add batch", icon: PlusCircle },
    { href: "/dashboard/operator/my-batches", label: "My batches", icon: Boxes },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/crops", label: "Crops", icon: Leaf },
    { href: "/dashboard/admin/users", label: "Users", icon: UsersRound },
    { href: "/dashboard/admin/batches", label: "Batches", icon: Boxes },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: WalletCards },
  ],
}

const ROLE_LABEL: Record<UserRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
}

function DashboardNav({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[]
  pathname: string
  onNavigate?: () => void
}) {
  return (
    <nav aria-label="Dashboard" className="space-y-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              active
                ? "bg-primary text-primary-foreground shadow-[0_10px_24px_-14px_var(--shadow-color)]"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
            )}
          >
            <Icon className="size-4.5 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function DashboardShell({
  children,
  requiredRole,
}: {
  children: React.ReactNode
  requiredRole?: UserRole
}) {
  const { user, isPending, signOut } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [signingOut, setSigningOut] = React.useState(false)
  const [lastPathname, setLastPathname] = React.useState(pathname)

  // Close the mobile sidebar on route change (state update during render).
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setSidebarOpen(false)
  }

  React.useEffect(() => {
    if (isPending) return
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    if (requiredRole && user.role !== requiredRole) {
      router.replace(getDashboardPath(user.role))
    }
  }, [isPending, user, requiredRole, pathname, router])

  if (isPending || !user || (requiredRole && user.role !== requiredRole)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading" />
      </div>
    )
  }

  const items = NAV_BY_ROLE[user.role]

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      router.replace("/")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="flex min-h-dvh bg-muted/30">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sidebar-border bg-sidebar p-4 transition-transform duration-300 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-2 pt-2 pb-6">
          <Logo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="relative mb-5 overflow-hidden rounded-xl border border-sidebar-border bg-gradient-to-br from-sidebar-accent to-sidebar p-3.5">
          <div className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-primary/15 blur-2xl" />
          <div className="relative">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Workspace
            </p>
            <p className="mt-1 font-heading text-base font-semibold text-sidebar-foreground">
              {ROLE_LABEL[user.role]} dashboard
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {items.length} tools available
            </p>
          </div>
        </div>

        <DashboardNav items={items} pathname={pathname} onNavigate={() => setSidebarOpen(false)} />

        <div className="mt-auto space-y-1 border-t border-sidebar-border pt-4">
          <Link
            href="/dashboard/profile"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Settings className="size-4.5" aria-hidden="true" />
            Profile settings
          </Link>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="size-4.5" aria-hidden="true" />
            Back to website
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-border/70 bg-card lg:hidden"
          >
            <Menu className="size-5" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold tracking-[0.14em] text-primary uppercase">
              {ROLE_LABEL[user.role]} workspace
            </p>
            <p className="truncate text-sm font-semibold text-foreground">
              {items.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.label ?? "Overview"}
            </p>
          </div>

          <ThemeToggle />
          <div className="hidden items-center gap-2 sm:flex">
            <UserAvatar user={user} className="size-9" />
            <div className="hidden xl:block">
              <p className="max-w-32 truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="max-w-32 truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
            <RoleBadge role={user.role} />
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Logout"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-border/70 bg-card text-danger transition-colors hover:bg-danger/10 disabled:opacity-60"
          >
            {signingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  )
}

export function DashboardPlaceholder({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: { href: string; label: string }
}) {
  const Icon = ShieldCheck
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-2 text-muted-foreground">{description}</p>
      <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 py-20 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-heading text-xl font-semibold text-foreground">
          Connected to your KrishiHaat account
        </h2>
        <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
          This workspace is ready for live data from the API. Your role-based access
          and theme preferences are already active.
        </p>
        {action && (
          <Link href={action.href} className={buttonVariants({ className: "mt-6 rounded-lg" })}>
            <Sprout aria-hidden="true" />
            {action.label}
          </Link>
        )}
      </div>
    </div>
  )
}


