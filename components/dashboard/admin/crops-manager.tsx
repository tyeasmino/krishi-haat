"use client"

import * as React from "react"
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import type { Crop } from "@/lib/types"

const CATEGORIES = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"] as const

type CropForm = {
  name: string
  category: (typeof CATEGORIES)[number]
  image: string
  season: string
  description: string
  isActive: boolean
}

const emptyForm: CropForm = {
  name: "",
  category: "Fruit",
  image: "",
  season: "",
  description: "",
  isActive: true,
}

type CropResponse = { success: boolean; data: Crop[] }
type OneCropResponse = { success: boolean; data: Crop; message?: string }

export function CropsManager() {
  const [crops, setCrops] = React.useState<Crop[]>([])
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [form, setForm] = React.useState<CropForm>(emptyForm)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch<CropResponse>("/api/v1/crops?all=true")
      setCrops(res.data ?? [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load crops."))
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void load()
  }, [load])

  function startEdit(crop: Crop) {
    setEditingId(crop._id)
    setForm({
      name: crop.name,
      category: crop.category,
      image: crop.image,
      season: crop.season,
      description: crop.description,
      isActive: crop.isActive,
    })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingId) {
        const res = await apiFetch<OneCropResponse>(`/api/v1/crops/${editingId}`, {
          method: "PATCH",
          json: form,
        })
        setCrops((prev) => prev.map((c) => (c._id === editingId ? res.data : c)))
        toast.success(res.message || "Crop updated.")
      } else {
        const res = await apiFetch<OneCropResponse>("/api/v1/crops", {
          method: "POST",
          json: form,
        })
        setCrops((prev) => [res.data, ...prev])
        toast.success(res.message || "Crop created.")
      }
      resetForm()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save crop."))
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(crop: Crop) {
    try {
      const res = await apiFetch<OneCropResponse>(`/api/v1/crops/${crop._id}/toggle-active`, {
        method: "PATCH",
      })
      setCrops((prev) => prev.map((c) => (c._id === crop._id ? res.data : c)))
      toast.success(res.message || "Crop status updated.")
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update crop status."))
    }
  }

  async function handleDelete(crop: Crop) {
    if (!confirm(`Delete "${crop.name}"? This cannot be undone.`)) return
    try {
      await apiFetch(`/api/v1/crops/${crop._id}`, { method: "DELETE" })
      setCrops((prev) => prev.filter((c) => c._id !== crop._id))
      if (editingId === crop._id) resetForm()
      toast.success("Crop deleted.")
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete crop."))
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>{editingId ? "Edit crop" : "Add new crop"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Crop name</label>
              <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Himsagar Mango" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as CropForm["category"] }))}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Image URL</label>
              <Input value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} placeholder="https://..." required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Season</label>
              <Input value={form.season} onChange={(e) => setForm((p) => ({ ...p, season: e.target.value }))} placeholder="May to July" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Short description..."
                required
                className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                className="size-4"
              />
              Active (can be used for new batches)
            </label>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : editingId ? <Pencil className="size-4" /> : <Plus className="size-4" />}
                {editingId ? "Update crop" : "Create crop"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  <X className="size-4" /> Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All crops</CardTitle>
          <span className="text-sm text-muted-foreground">{crops.length} total</span>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="size-7 animate-spin text-primary" />
            </div>
          ) : crops.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
              No crops yet. Create your first crop.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-3 pr-3 font-medium">Crop</th>
                    <th className="py-3 pr-3 font-medium">Category</th>
                    <th className="py-3 pr-3 font-medium">Season</th>
                    <th className="py-3 pr-3 font-medium">Status</th>
                    <th className="py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {crops.map((crop) => (
                    <tr key={crop._id} className="border-b align-middle">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={crop.image} alt={crop.name} className="size-11 rounded-lg object-cover bg-muted" />
                          <div>
                            <p className="font-medium text-foreground">{crop.name}</p>
                            <p className="line-clamp-1 max-w-[260px] text-xs text-muted-foreground">{crop.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-muted-foreground">{crop.category}</td>
                      <td className="py-3 pr-3 text-muted-foreground">{crop.season}</td>
                      <td className="py-3 pr-3">
                        <button type="button" onClick={() => handleToggle(crop)} title="Toggle active status">
                          <Badge variant={crop.isActive ? "default" : "secondary"}>
                            {crop.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </button>
                      </td>
                      <td className="py-3">
                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" size="sm" onClick={() => startEdit(crop)}>
                            <Pencil className="size-4" /> Edit
                          </Button>
                          <Button type="button" variant="destructive" size="sm" onClick={() => handleDelete(crop)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
