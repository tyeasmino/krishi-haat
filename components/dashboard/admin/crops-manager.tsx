"use client"

import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
  const [deletingCrop, setDeletingCrop] = React.useState<Crop | null>(null)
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

  async function confirmDelete() {
    if (!deletingCrop) return
    const crop = deletingCrop
    try {
      await apiFetch(`/api/v1/crops/${crop._id}`, { method: "DELETE" })
      setCrops((prev) => prev.filter((c) => c._id !== crop._id))
      if (editingId === crop._id) resetForm()
      toast.success("Crop deleted.")
      setDeletingCrop(null)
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
              <label htmlFor="crop-name" className="mb-1.5 block text-sm font-medium text-foreground">
                Crop name
              </label>
              <Input
                id="crop-name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Himsagar Mango"
                className="h-10"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Category</label>
              <Select
                value={form.category}
                onValueChange={(value) =>
                  setForm((p) => ({ ...p, category: value as CropForm["category"] }))
                }
              >
                <SelectTrigger className="h-10 w-full rounded-lg px-3">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="crop-image" className="mb-1.5 block text-sm font-medium text-foreground">
                Image URL
              </label>
              <Input
                id="crop-image"
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="https://..."
                className="h-10"
                required
              />
            </div>
            <div>
              <label htmlFor="crop-season" className="mb-1.5 block text-sm font-medium text-foreground">
                Season
              </label>
              <Input
                id="crop-season"
                value={form.season}
                onChange={(e) => setForm((p) => ({ ...p, season: e.target.value }))}
                placeholder="May to July"
                className="h-10"
                required
              />
            </div>
            <div>
              <label htmlFor="crop-description" className="mb-1.5 block text-sm font-medium text-foreground">
                Description
              </label>
              <textarea
                id="crop-description"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Short description..."
                required
                className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>
            <div className="rounded-lg border border-border/70 bg-muted/30 p-3">
              <label htmlFor="crop-active" className="flex cursor-pointer items-start gap-3">
                <Checkbox
                  id="crop-active"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="mt-0.5"
                />
                <span>
                  <span className="block text-sm font-medium text-foreground">
                    Active (can be used for new batches)
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Only active crops appear in the operator batch form.
                  </span>
                </span>
              </label>
            </div>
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
                          <Button type="button" variant="destructive" size="sm" onClick={() => setDeletingCrop(crop)}>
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

      {deletingCrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-crop-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 id="delete-crop-title" className="font-heading text-xl font-semibold text-foreground">
              Delete &ldquo;{deletingCrop.name}&rdquo;?
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Crops used by a harvest batch cannot be deleted; deactivate them instead. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setDeletingCrop(null)}>
                Keep crop
              </Button>
              <Button variant="destructive" onClick={confirmDelete}>
                Delete crop
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
