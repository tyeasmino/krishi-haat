"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowRight,
  BadgeCheck,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Sprout,
  UserRound,
  X,
} from "lucide-react"

import { Logo } from "@/components/layout/logo"
import {
  RoleBadge,
  UserAvatar,
  UserMenu,
} from "@/components/layout/user-menu"
import {
  getDashboardPath,
  useAuth,
} from "@/components/providers/auth-provider"
import { buttonVariants } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai", label: "AI Assistant" },
  { href: "/about", label: "About" },
] as const

function isActiveRoute(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, signOut } = useAuth()

  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [isSigningOut, setIsSigningOut] = React.useState(false)
  const [lastPathname, setLastPathname] = React.useState(pathname)

  // Close the mobile sheet when the route changes (state update during render).
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setMobileOpen(false)
  }

  React.useEffect(() => {
    if (!mobileOpen) return

    const mediaQuery = window.matchMedia("(min-width: 1024px)")
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false)
    }

    mediaQuery.addEventListener("change", onMediaChange)
    document.addEventListener("keydown", onKeyDown)

    return () => {
      mediaQuery.removeEventListener("change", onMediaChange)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [mobileOpen])

  const closeMobile = () => setMobileOpen(false)

  async function handleMobileSignOut() {
    setIsSigningOut(true)
    try {
      await signOut()
      setMobileOpen(false)
      router.push("/")
      router.refresh()
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background shadow-[0_10px_30px_-24px_var(--shadow-color)]">
      {/* Utility strip — desktop only */}
      <div className="hidden border-b border-primary/15 bg-primary text-primary-foreground lg:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-8 text-[11px] font-medium tracking-wide">
          <span className="inline-flex items-center gap-2">
            <Sprout className="size-3.5" aria-hidden="true" />
            Harvest pre-orders, straight from the farmer
          </span>
          <span className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              Dhaka, Bangladesh
            </span>
            <a
              href="mailto:support@krishihaat.com"
              className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
            >
              <Mail className="size-3.5" aria-hidden="true" />
              support@krishihaat.com
            </a>
          </span>
        </div>
      </div>

      {/* Main navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary"
          className="flex h-[4.5rem] items-center justify-between gap-3"
        >
          <div className="shrink-0">
            <Logo onClick={closeMobile} />
          </div>

          {/* Center pill navigation */}
          <ul className="hidden items-center gap-0.5 rounded-full border border-border/70 bg-muted/60 p-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isActiveRoute(pathname, link.href)
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.875rem] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-background hover:text-foreground"
                    )}
                  >
                    {active && (
                      <span
                        className="size-1.5 rounded-full bg-primary-foreground/80"
                        aria-hidden="true"
                      />
                    )}
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            {user ? (
              <div className="hidden shrink-0 sm:block">
                <UserMenu />
              </div>
            ) : (
              // Hidden below `sm` inside a plain wrapper: `buttonVariants`
              // already includes `inline-flex`, which would otherwise beat the
              // `hidden` class (same specificity, later in the stylesheet) and
              // force the navbar to overflow on phones.
              <div className="hidden shrink-0 items-center gap-2 sm:flex">
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({
                    className: "h-10 rounded-lg px-4",
                  })}
                >
                  Register
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className={cn(
                "inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 lg:hidden",
                mobileOpen
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border/70 bg-muted/60 text-foreground hover:border-primary/35"
              )}
            >
              {mobileOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile sheet — solid background so page content never shows through */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-border bg-background lg:hidden"
        >
          <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto px-4 pt-4 pb-6 sm:px-6">
            {user && (
              <div className="mb-4 flex items-center gap-3 rounded-xl border border-border/70 bg-muted/50 p-3">
                <UserAvatar user={user} className="size-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <RoleBadge role={user.role} />
              </div>
            )}

            <ul className="space-y-1.5">
              {NAV_LINKS.map((link, index) => {
                const active = isActiveRoute(pathname, link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={closeMobile}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                        active
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-border/70 bg-card text-foreground hover:border-primary/30"
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-6 shrink-0 place-items-center rounded-md text-[11px] font-bold",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                        aria-hidden="true"
                      >
                        0{index + 1}
                      </span>
                      <span className="flex-1">{link.label}</span>
                      {active && (
                        <BadgeCheck className="size-4" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="mt-5 border-t border-border/70 pt-5">
              {user ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Link
                    href={getDashboardPath(user.role)}
                    onClick={closeMobile}
                    className={buttonVariants({
                      className: "h-11 w-full rounded-lg",
                    })}
                  >
                    <LayoutDashboard aria-hidden="true" />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    onClick={closeMobile}
                    className={buttonVariants({
                      variant: "outline",
                      className: "h-11 w-full rounded-lg",
                    })}
                  >
                    <UserRound aria-hidden="true" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleMobileSignOut}
                    disabled={isSigningOut}
                    className={buttonVariants({
                      variant: "destructive",
                      className: "h-11 w-full rounded-lg sm:col-span-2",
                    })}
                  >
                    {isSigningOut ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <LogOut aria-hidden="true" />
                    )}
                    {isSigningOut ? "Logging out…" : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Link
                    href="/login"
                    onClick={closeMobile}
                    className={buttonVariants({
                      variant: "outline",
                      className: "h-11 w-full rounded-lg",
                    })}
                  >
                    <LogIn aria-hidden="true" />
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMobile}
                    className={buttonVariants({
                      className: "h-11 w-full rounded-lg",
                    })}
                  >
                    Register
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>

            <p className="mt-5 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
              <Sprout className="size-3.5 text-success" aria-hidden="true" />
              Fresh from farm, fair for all.
            </p>
          </div>
        </div>
      )}
    </header>
  )
}
