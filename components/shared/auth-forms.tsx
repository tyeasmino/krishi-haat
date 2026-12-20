"use client"

import {
  AlertCircle,
  ArrowRight,
  Check,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Sprout,
  UserRound,
} from "lucide-react"
import { motion } from "motion/react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import * as React from "react"
import { toast } from "sonner"

import { Logo } from "@/components/layout/logo"
import { getDashboardPath, useAuth } from "@/components/providers/auth-provider"
import { FarmerMotion } from "@/components/shared/farmer-motion"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DISTRICTS } from "@/lib/krishi"
import { cn } from "@/lib/utils"

/**
 * Default to same-origin auth calls so Next.js rewrites can proxy to the API.
 * This makes session cookies work reliably in local/LAN dev.
 */
const AUTH_BASE_URL = (process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? "").replace(/\/$/, "")

const DEMO_ACCOUNTS = [
  { key: "admin", label: "Admin", email: "admin@gmail.com", icon: ShieldCheck },
  { key: "operator", label: "Operator", email: "operator1@gmail.com", icon: Sprout },
  { key: "buyer", label: "Buyer", email: "buyer1@gmail.com", icon: UserRound },
] as const

function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer: React.ReactNode
}) {
  return (
    <div className="bg-muted/30">
      <div className="mx-auto grid min-h-[calc(100dvh-4.25rem)] max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 1, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto w-full max-w-md"
        >
          <Logo />
          <h1 className="mt-8 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{subtitle}</p>
          <motion.div
            initial={{ opacity: 1, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
            className="mt-8 rounded-2xl border border-border/70 bg-card p-6 shadow-[0_20px_60px_-34px_var(--shadow-color)] sm:p-8"
          >
            {children}
          </motion.div>
          <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
        </motion.div>

        <div className="relative hidden lg:block">
          <motion.div
            initial={{ opacity: 1, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut", delay: 0.12 }}
            className="relative aspect-[4/4.5] overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_28px_70px_-34px_var(--shadow-color)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?q=80&w=1200&auto=format&fit=crop"
              alt="Farmer working in a green field"
              className="size-full object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <FarmerMotion
              className="absolute top-6 left-6 z-10 w-60"
              name="Meet the farmers"
              detail="Behind every harvest"
            />
            <div className="absolute right-6 bottom-6 left-6 text-white">
              <p className="font-heading text-2xl font-semibold leading-snug">
                “Every kilo has a farm, a farmer and a story.”
              </p>
              <p className="mt-2 text-sm text-white/75">— The KrishiHaat promise</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-xs text-danger">
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}



export function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const { user, refresh } = useAuth()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [demoLoading, setDemoLoading] = React.useState<string | null>(null)

  const nextPath = params.get("next")

  React.useEffect(() => {
    if (user) {
      const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : null
      router.replace(safeNext ?? getDashboardPath(user.role))
    }
  }, [user, nextPath, router])

  async function performLogin(loginEmail: string, loginPassword: string, demoKey?: string) {
    setError(null)

    const normalizedEmail = loginEmail.trim()
    if (!normalizedEmail || !loginPassword) {
      setError("Email and password are required.")
      return
    }

    if (demoKey) setDemoLoading(demoKey)
    else setLoading(true)

    try {
      const res = await fetch(`${AUTH_BASE_URL}/api/auth/sign-in/email`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password: loginPassword }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        const message =
          typeof data?.message === "string" ? data.message : "Invalid email or password."
        setError(message)
        toast.error(message)
        return
      }

      const role =
        data && typeof data === "object" && data.user && typeof data.user === "object"
          ? (data.user as { role?: string }).role
          : undefined
      const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : null
      const destination =
        safeNext ??
        getDashboardPath(role === "admin" || role === "operator" || role === "user" ? role : "user")

      setEmail("")
      setPassword("")
      toast.success("Logged in successfully.")
      await refresh()
      router.replace(destination)
      router.refresh()
    } catch {
      setError("Unable to reach the server. Please try again.")
    } finally {
      setLoading(false)
      setDemoLoading(null)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void performLogin(email, password)
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your pre-orders, harvest batches or platform settings."
      footer={
        <>
          New to KrishiHaat?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-foreground">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 pl-10"
              aria-invalid={Boolean(error && !email)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              className="h-11 pr-11 pl-10"
              aria-invalid={Boolean(error && !password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 inline-flex size-6 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {error && (
          <p className="flex items-start gap-2 rounded-lg bg-danger/10 px-3 py-2.5 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || demoLoading !== null}
          className={cn(buttonVariants({ size: "xl", className: "w-full rounded-lg" }), "disabled:opacity-60")}
        >
          {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {loading ? "Logging in…" : "Log in"}
          {!loading && <ArrowRight aria-hidden="true" />}
        </button>

        <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
          <p className="text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Quick demo login
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((account) => {
              const Icon = account.icon
              const busy = demoLoading === account.key || loading
              return (
                <button
                  key={account.key}
                  type="button"
                  disabled={busy}
                  onClick={() => void performLogin(account.email, "Abcd1234", account.key)}
                  className="flex items-center justify-center gap-4 rounded-lg border border-border-strong bg-card px-2 py-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5 disabled:opacity-60"
                >
                  {demoLoading === account.key ? (
                    <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                  ) : (
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                  )}
                  {account.label}
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            One-click login · Password: Abcd1234
          </p>
        </div>

        <div className="relative py-1 text-center">
          <span className="relative z-10 bg-card px-3 text-xs text-muted-foreground">or</span>
          <span className="absolute inset-x-0 top-1/2 h-px bg-border" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={async () => {
            try {
              const safeNext =
                nextPath && nextPath.startsWith("/") ? nextPath : "/dashboard/user"
              const res = await fetch(`${AUTH_BASE_URL}/api/auth/sign-in/social`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  provider: "google",
                  callbackURL: `${window.location.origin}${safeNext}`,
                  errorCallbackURL: `${window.location.origin}/login`,
                }),
              })
              const data = await res.json().catch(() => null)
              if (!res.ok || typeof data?.url !== "string") {
                toast.error(
                  typeof data?.message === "string"
                    ? data.message
                    : "Google sign-in is not available right now."
                )
                return
              }
              window.location.assign(data.url)
            } catch {
              toast.error("Unable to start Google sign-in. Please try again.")
            }
          }}
          className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-border-strong bg-background text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
            <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51Z" />
          </svg>
          Continue with Google
        </button>
      </form>
    </AuthShell>
  )
}

export function RegisterForm() {
  const router = useRouter()
  const { user, refresh } = useAuth()
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    district: "",
    accountType: "user" as "user" | "operator",
    farmName: "",
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [generalError, setGeneralError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (user) router.replace(getDashboardPath(user.role))
  }, [user, router])

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: "" }))
  }

  function validate() {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = "Full name is required."
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address."
    if (form.password.length < 6) next.password = "Password must be at least 6 characters."
    else if (!/[A-Z]/.test(form.password)) next.password = "Include at least one uppercase letter."
    else if (!/[a-z]/.test(form.password)) next.password = "Include at least one lowercase letter."
    if (!form.phone.trim()) next.phone = "Phone number is required."
    if (!form.district) next.district = "Select your district."
    if (form.accountType === "operator" && !form.farmName.trim()) {
      next.farmName = "Farm / group name is required for operators."
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setGeneralError(null)
    if (!validate()) return

    setLoading(true)
    try {
      const res = await fetch(`${AUTH_BASE_URL}/api/auth/sign-up/email`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          district: form.district,
          role: form.accountType,
          farmName: form.accountType === "operator" ? form.farmName.trim() : undefined,
          callbackURL: "/",
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        const message =
          typeof data?.message === "string"
            ? data.message
            : "Registration failed. Please try again."
        setGeneralError(message)
        toast.error(message)
        return
      }

      const responseUser =
        data && typeof data === "object" && data.user && typeof data.user === "object"
          ? (data.user as { role?: string })
          : null
      const createdRole =
        responseUser?.role === "admin" || responseUser?.role === "operator" || responseUser?.role === "user"
          ? responseUser.role
          : form.accountType

      setForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        district: "",
        accountType: "user",
        farmName: "",
      })
      setErrors({})

      toast.success(
        createdRole === "operator"
          ? "Account created. Your operator profile is pending admin verification."
          : "Account created successfully."
      )

      await refresh()
      router.replace(getDashboardPath(createdRole))
      router.refresh()
    } catch {
      const message = "Unable to reach the server. Please try again."
      setGeneralError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const passwordRules = [
    { ok: form.password.length >= 6, label: "6+ characters" },
    { ok: /[A-Z]/.test(form.password), label: "Uppercase" },
    { ok: /[a-z]/.test(form.password), label: "Lowercase" },
  ]

  return (
    <AuthShell
      title="Create your account"
      subtitle="Buy fresh harvests, or join as a verified operator and sell directly to city buyers."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-foreground">Full name</label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your full name" className="h-11 pl-10" />
          </div>
          <FieldError message={errors.name} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-email" className="mb-2 block text-sm font-medium text-foreground">Email address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="reg-email" type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" className="h-11 pl-10" aria-invalid={Boolean(errors.email)} />
            </div>
            <FieldError message={errors.email} />
          </div>
          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-medium text-foreground">Phone</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="01XXXXXXXXX" className="h-11 pl-10" aria-invalid={Boolean(errors.phone)} />
            </div>
            <FieldError message={errors.phone} />
          </div>
        </div>

        <div>
          <label htmlFor="reg-password" className="mb-2 block text-sm font-medium text-foreground">Password</label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="Create a strong password"
              className="h-11 pl-10"
              aria-invalid={Boolean(errors.password)}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Password requirements">
            {passwordRules.map((rule) => (
              <div
                key={rule.label}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-all duration-200",
                  rule.ok
                    ? "border-success/30 bg-success/10 text-success"
                    : "border-border/70 bg-muted/40 text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded-full transition-colors duration-200",
                    rule.ok ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                  )}
                  aria-hidden="true"
                >
                  {rule.ok ? <Check className="size-2.5" /> : <Circle className="size-2.5" />}
                </span>
                <span className="whitespace-nowrap">{rule.label}</span>
              </div>
            ))}
          </div>
          <FieldError message={errors.password} />
        </div>

        <div>
          <label htmlFor="district" className="mb-2 block text-sm font-medium text-foreground">District</label>
          <Select value={form.district} onValueChange={(value) => update("district", value ?? "")}>
            <SelectTrigger
              id="district"
              aria-invalid={Boolean(errors.district)}
              className="h-11 w-full rounded-lg border-border-strong bg-background px-3.5 text-sm text-foreground data-[size=default]:h-11"
            >
              <SelectValue placeholder="Select your district" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="max-h-72">
              {DISTRICTS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errors.district} />
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-foreground">Account type</legend>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => update("accountType", "user")}
              className={cn(
                "flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-sm transition-colors",
                form.accountType === "user"
                  ? "border-primary/50 bg-primary/10 text-foreground"
                  : "border-border-strong bg-background text-muted-foreground hover:border-primary/30"
              )}
            >
              <UserRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block font-semibold">Buyer</span>
                <span className="block text-[11px] text-muted-foreground">Pre-order produce</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => update("accountType", "operator")}
              className={cn(
                "flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-sm transition-colors",
                form.accountType === "operator"
                  ? "border-primary/50 bg-primary/10 text-foreground"
                  : "border-border-strong bg-background text-muted-foreground hover:border-primary/30"
              )}
            >
              <Sprout className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block font-semibold">Operator</span>
                <span className="block text-[11px] text-muted-foreground">Sell your harvest</span>
              </span>
            </button>
          </div>
        </fieldset>

        {form.accountType === "operator" && (
          <div>
            <label htmlFor="farmName" className="mb-2 block text-sm font-medium text-foreground">Farm / group name</label>
            <Input id="farmName" value={form.farmName} onChange={(e) => update("farmName", e.target.value)} placeholder="e.g. Barind Mango Growers" className="h-11" />
            <FieldError message={errors.farmName} />
            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-4 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Your account will be reviewed by an admin before you can post batches.
            </p>
          </div>
        )}

        {generalError && (
          <p className="flex items-start gap-2 rounded-lg bg-danger/10 px-3 py-2.5 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {generalError}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={cn(buttonVariants({ size: "xl", className: "w-full rounded-lg" }), "disabled:opacity-60")}
        >
          {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  )
}
