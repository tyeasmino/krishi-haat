"use client"

import * as React from "react"

export type UserRole = "user" | "operator" | "admin"

export interface SessionUser {
  id: string
  name: string
  email: string
  image?: string | null
  role: UserRole
  phone?: string | null
  district?: string | null
  address?: string | null
  farmName?: string | null
  isVerified?: boolean
}

interface AuthContextValue {
  user: SessionUser | null
  isPending: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

/**
 * Auth requests go through a same-origin Next.js rewrite (/api/auth/* -> API).
 * This avoids cross-origin cookie issues in dev/LAN environments.
 * Set NEXT_PUBLIC_AUTH_BASE_URL to an absolute URL only when you intentionally
 * want cross-origin auth requests.
 */
const AUTH_BASE_URL = (process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? "").replace(/\/$/, "")

const ROLES: UserRole[] = ["user", "operator", "admin"]

const AuthContext = React.createContext<AuthContextValue | null>(null)

function normalizeUser(raw: Record<string, unknown>): SessionUser | null {
  if (typeof raw.email !== "string" || !raw.email) return null

  const role = ROLES.includes(raw.role as UserRole) ? (raw.role as UserRole) : "user"

  return {
    id: String(raw.id ?? raw._id ?? raw.email),
    name: typeof raw.name === "string" && raw.name ? raw.name : "KrishiHaat member",
    email: raw.email,
    image: typeof raw.image === "string" ? raw.image : null,
    role,
    phone: typeof raw.phone === "string" ? raw.phone : null,
    district: typeof raw.district === "string" ? raw.district : null,
    address: typeof raw.address === "string" ? raw.address : null,
    farmName: typeof raw.farmName === "string" ? raw.farmName : null,
    isVerified: typeof raw.isVerified === "boolean" ? raw.isVerified : undefined,
  }
}

async function fetchSession(): Promise<SessionUser | null> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 4000)

  try {
    const res = await fetch(`${AUTH_BASE_URL}/api/auth/get-session`, {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
    })

    if (!res.ok) return null

    const data: unknown = await res.json()
    const payload =
      data && typeof data === "object" && "user" in data
        ? (data as { user?: Record<string, unknown> }).user
        : (data as Record<string, unknown> | null)

    return payload && typeof payload === "object" ? normalizeUser(payload) : null
  } catch {
    return null
  } finally {
    window.clearTimeout(timeout)
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<SessionUser | null>(null)
  const [isPending, setIsPending] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false

    fetchSession().then((nextUser) => {
      if (cancelled) return
      setUser(nextUser)
      setIsPending(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const refresh = React.useCallback(async () => {
    setIsPending(true)
    setUser(await fetchSession())
    setIsPending(false)
  }, [])

  const signOut = React.useCallback(async () => {
    try {
      await fetch(`${AUTH_BASE_URL}/api/auth/sign-out`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
    } catch {
      // Even if the network call fails, clear the local session view.
    }
    setUser(null)
  }, [])

  const value = React.useMemo(
    () => ({ user, isPending, refresh, signOut }),
    [user, isPending, refresh, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>")
  }
  return context
}

export function getDashboardPath(role: UserRole) {
  switch (role) {
    case "admin":
      return "/dashboard/admin"
    case "operator":
      return "/dashboard/operator"
    default:
      return "/dashboard/user"
  }
}

export function getRoleLabel(role: UserRole) {
  switch (role) {
    case "admin":
      return "Admin"
    case "operator":
      return "Operator"
    default:
      return "User"
  }
}
