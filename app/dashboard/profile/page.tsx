"use client"

import * as React from "react"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"

import { useAuth } from "@/components/providers/auth-provider"
import { RoleBadge, UserAvatar } from "@/components/layout/user-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { apiFetch, getApiErrorMessage } from "@/lib/api"

type MeResponse = { success: boolean; data: Record<string, unknown> }

export default function ProfilePage() {
  const { user, refresh } = useAuth()
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "",
    phone: "",
    district: "",
    address: "",
    farmName: "",
    image: "",
  })

  React.useEffect(() => {
    if (!user) return
    setForm({
      name: user.name || "",
      phone: user.phone || "",
      district: user.district || "",
      address: user.address || "",
      farmName: user.farmName || "",
      image: user.image || "",
    })
  }, [user])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await apiFetch<MeResponse>("/api/v1/users/me", { method: "PATCH", json: form })
      await refresh()
      toast.success("Profile updated.")
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update profile."))
    } finally {
      setSaving(false)
    }
  }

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

        <form onSubmit={onSubmit} className="mt-8 grid gap-5 border-t border-border/70 pt-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Full name</label>
            <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Phone</label>
            <Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">District</label>
            <Input value={form.district} onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Address</label>
            <Input value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
          </div>
          {user?.role === "operator" && (
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium">Farm / group name</label>
              <Input value={form.farmName} onChange={(e) => setForm((p) => ({ ...p, farmName: e.target.value }))} />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Profile image URL</label>
            <Input value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} placeholder="https://..." />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
