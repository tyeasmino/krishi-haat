"use client"

import * as React from "react"
import { CheckCircle2, Loader2, Search, ShieldAlert, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import type { AppUser } from "@/lib/types"

type UsersResponse = { success: boolean; data: AppUser[] }
type UserResponse = { success: boolean; data: AppUser; message?: string }

export function UsersManager() {
  const [users, setUsers] = React.useState<AppUser[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [role, setRole] = React.useState("")
  const [actingId, setActingId] = React.useState<string | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (role) params.set("role", role)
      if (search.trim()) params.set("search", search.trim())
      const qs = params.toString()
      const res = await apiFetch<UsersResponse>(`/api/v1/users${qs ? `?${qs}` : ""}`)
      setUsers(res.data ?? [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load users."))
    } finally {
      setLoading(false)
    }
  }, [role, search])

  React.useEffect(() => {
    void load()
  }, [load])

  async function verify(user: AppUser, isVerified: boolean) {
    setActingId(user._id)
    try {
      const res = await apiFetch<UserResponse>(`/api/v1/users/${user._id}/verify`, {
        method: "PATCH",
        json: { isVerified },
      })
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, ...res.data } : u)))
      toast.success(res.message || "Operator updated.")
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update operator."))
    } finally {
      setActingId(null)
    }
  }

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <CardTitle>User management</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Review accounts and verify operators before they can post batches.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name/email..." className="pl-9 sm:w-64" />
          </div>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="">All roles</option>
            <option value="user">Buyer</option>
            <option value="operator">Operator</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="size-7 animate-spin text-primary" /></div>
        ) : users.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-3 pr-3 font-medium">User</th>
                  <th className="py-3 pr-3 font-medium">Role</th>
                  <th className="py-3 pr-3 font-medium">District</th>
                  <th className="py-3 pr-3 font-medium">Farm / Phone</th>
                  <th className="py-3 pr-3 font-medium">Status</th>
                  <th className="py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b align-middle">
                    <td className="py-3 pr-3">
                      <p className="font-medium text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 text-muted-foreground">{user.district || "—"}</td>
                    <td className="py-3 pr-3 text-muted-foreground">
                      <div>{user.farmName || "—"}</div>
                      <div className="text-xs">{user.phone || ""}</div>
                    </td>
                    <td className="py-3 pr-3">
                      {user.role === "operator" ? (
                        user.isVerified ? (
                          <span className="inline-flex items-center gap-1.5 text-success"><ShieldCheck className="size-4" /> Verified</span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-warning"><ShieldAlert className="size-4" /> Pending</span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground"><CheckCircle2 className="size-4" /> Active</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {user.role === "operator" ? (
                        user.isVerified ? (
                          <Button size="sm" variant="outline" disabled={actingId === user._id} onClick={() => verify(user, false)}>
                            {actingId === user._id ? <Loader2 className="size-4 animate-spin" /> : null}
                            Mark unverified
                          </Button>
                        ) : (
                          <Button size="sm" disabled={actingId === user._id} onClick={() => verify(user, true)}>
                            {actingId === user._id ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                            Verify operator
                          </Button>
                        )
                      ) : (
                        <span className="text-xs text-muted-foreground">No action</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
