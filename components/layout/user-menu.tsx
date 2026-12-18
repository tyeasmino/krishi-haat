"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShieldCheck,
  Sprout,
  UserRound,
} from "lucide-react"

import {
  getDashboardPath,
  getRoleLabel,
  useAuth,
  type SessionUser,
  type UserRole,
} from "@/components/providers/auth-provider"
import { cn } from "@/lib/utils"

export function UserAvatar({
  user,
  className,
}: {
  user: SessionUser
  className?: string
}) {
  const [failed, setFailed] = React.useState(false)

  const initials =
    user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "K"

  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-sm font-bold text-primary ring-1 ring-primary/20",
        className
      )}
    >
      {user.image && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt={user.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        initials
      )}
    </span>
  )
}

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  user: "border-info/25 bg-info/10 text-info",
  operator: "border-success/25 bg-success/10 text-success",
  admin: "border-accent-foreground/15 bg-accent text-accent-foreground",
}

const ROLE_ICONS: Record<UserRole, React.ComponentType<{ className?: string }>> = {
  user: UserRound,
  operator: Sprout,
  admin: ShieldCheck,
}

export function RoleBadge({
  role,
  className,
}: {
  role: UserRole
  className?: string
}) {
  const Icon = ROLE_ICONS[role]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] leading-4 font-bold tracking-[0.12em] uppercase",
        ROLE_BADGE_STYLES[role],
        className
      )}
    >
      <Icon className="size-2.5" />
      {getRoleLabel(role)}
    </span>
  )
}

export function UserMenu() {
  const { user, signOut } = useAuth()
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const [isSigningOut, setIsSigningOut] = React.useState(false)
  const [lastPathname, setLastPathname] = React.useState(pathname)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const router = useRouter()

  // Close the dropdown whenever the route changes (adjust state during render)
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  React.useEffect(() => {
    if (!open) return

    function onPointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)

    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  if (!user) return null

  const dashboardHref = getDashboardPath(user.role)

  async function handleSignOut() {
    setIsSigningOut(true)
    try {
      await signOut()
      setOpen(false)
      router.push("/")
      router.refresh()
    } finally {
      setIsSigningOut(false)
    }
  }

  const itemClass =
    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-popover-foreground transition-colors outline-none hover:bg-muted focus-visible:bg-muted"

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border py-1 pr-2.5 pl-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
          open
            ? "border-primary/40 bg-primary/10"
            : "border-border/70 bg-card/60 hover:border-primary/30 hover:bg-muted"
        )}
      >
        <UserAvatar user={user} className="size-8 text-xs" />
        <span className="hidden max-w-28 truncate text-sm font-semibold text-foreground xl:block">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          id="user-menu"
          role="menu"
          aria-label="Account menu"
          className="absolute top-[calc(100%+0.65rem)] right-0 z-50 w-72 origin-top-right overflow-hidden rounded-2xl border border-border-strong bg-popover p-2 text-popover-foreground shadow-[0_28px_70px_-20px_var(--shadow-color)]"
        >
          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-2.5">
            <UserAvatar user={user} className="size-11 text-base" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-popover-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              <div className="mt-1.5">
                <RoleBadge role={user.role} />
              </div>
            </div>
          </div>

          <div className="mt-1.5 space-y-0.5">
            <Link
              href={dashboardHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <LayoutDashboard className="size-4 text-primary" />
              <span className="flex-1">Dashboard</span>
              <span className="text-[11px] font-medium text-muted-foreground">
                {getRoleLabel(user.role)}
              </span>
            </Link>
            <Link
              href="/dashboard/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <UserRound className="size-4 text-muted-foreground" />
              Profile
            </Link>
          </div>

          <div className="my-1.5 h-px bg-border" />

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors outline-none hover:bg-danger/10 focus-visible:bg-danger/10 disabled:pointer-events-none disabled:opacity-60"
          >
            {isSigningOut ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}
            {isSigningOut ? "Logging out…" : "Logout"}
          </button>
        </div>
      )}
    </div>
  )
}
