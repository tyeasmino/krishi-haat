"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/components/providers/auth-provider"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import type { Batch, Crop } from "@/lib/types"

type CropsResponse = { success: boolean; data: Crop[] }
type BatchResponse = { success: boolean; data: Batch; message?: string }

type FormState = {
  cropId: string
  title: string
  description: string
  image: string
  district: string
  harvestDate: string
  totalKg: string
  pricePerKg: string
  minOrderKg: string
  deliveryCharge: string
}

function initialForm(initial?: Batch, district = ""): FormState {
  if (initial) {
    return {
      cropId: initial.cropId,
      title: initial.title,
      description: initial.description,
      image: initial.image,
      district: initial.district,
      harvestDate: String(initial.harvestDate).slice(0, 10),
      totalKg: String(initial.totalKg),
      pricePerKg: String(initial.pricePerKg),
      minOrderKg: String(initial.minOrderKg),
      deliveryCharge: String(initial.deliveryCharge),
    }
  }

  return {
    cropId: "",
    title: "",
    description: "",
    image: "",
    district,
    harvestDate: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "5",
    deliveryCharge: "0",
  }
}

export function BatchForm({
  initial,
  redirectTo,
  onUpdated,
}: {
  initial?: Batch
  redirectTo?: string
  onUpdated?: (batch: Batch) => void
}) {
  const { user } = useAuth()
  const router = useRouter()
  const [crops, setCrops] = React.useState<Crop[]>([])
  const [loadingCrops, setLoadingCrops] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState<FormState>(() => initialForm(initial, user?.district ?? ""))

  React.useEffect(() => {
    let cancelled = false
    apiFetch<CropsResponse>("/api/v1/crops")
      .then((res) => {
        if (!cancelled) setCrops(res.data ?? [])
      })
      .catch((error) => toast.error(getApiErrorMessage(error, "Failed to load crops.")))
      .finally(() => {
        if (!cancelled) setLoadingCrops(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  React.useEffect(() => {
    if (user?.district) {
      setForm((prev) => ({ ...prev, district: prev.district || user.district || "" }))
    }
  }, [user?.district])

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleCropChange(cropId: string) {
    const selected = crops.find((c) => c._id === cropId)
    setForm((prev) => ({
      ...prev,
      cropId,
      image: selected?.image ?? prev.image,
      title: prev.title || (selected ? `${selected.name}, early harvest` : ""),
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.cropId) {
      toast.error("Please select a crop.")
      return
    }

    setSaving(true)
    try {
      const body = {
        cropId: form.cropId,
        title: form.title.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        district: form.district.trim(),
        harvestDate: form.harvestDate,
        totalKg: Number(form.totalKg),
        pricePerKg: Number(form.pricePerKg),
        minOrderKg: Number(form.minOrderKg),
        deliveryCharge: Number(form.deliveryCharge),
      }

      const res = initial
        ? await apiFetch<BatchResponse>(`/api/v1/batches/${initial._id}`, { method: "PATCH", json: body })
        : await apiFetch<BatchResponse>("/api/v1/batches", { method: "POST", json: body })

      toast.success(res.message || (initial ? "Batch updated." : "Batch published."))
      onUpdated?.(res.data)

      if (!initial) setForm(initialForm(undefined, user?.district ?? ""))
      if (redirectTo) router.push(redirectTo)
      router.refresh()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save batch."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initial ? "Edit harvest batch" : "Harvest batch details"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Crop</label>
            <select
              value={form.cropId}
              onChange={(e) => handleCropChange(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              required
              disabled={Boolean(initial)}
            >
              <option value="">
                {loadingCrops ? "Loading crops…" : "Select an active crop"}
              </option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name} ({crop.category})
                </option>
              ))}
            </select>
            {initial && (
              <p className="mt-1 text-xs text-muted-foreground">
                Crop cannot be changed while the batch is open.
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Batch title</label>
            <Input value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Rajshahi Himsagar, early harvest" required />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Farm, quality, packing and delivery details…"
              required
              className="min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Image URL</label>
            <Input value={form.image} onChange={(e) => update("image", e.target.value)} placeholder="https://..." required />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">District</label>
            <Input value={form.district} onChange={(e) => update("district", e.target.value)} placeholder="Rajshahi" required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Expected harvest date</label>
            <Input type="date" value={form.harvestDate} onChange={(e) => update("harvestDate", e.target.value)} required />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Total kg</label>
            <Input type="number" min={1} value={form.totalKg} onChange={(e) => update("totalKg", e.target.value)} required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Price per kg (BDT)</label>
            <Input type="number" min={1} value={form.pricePerKg} onChange={(e) => update("pricePerKg", e.target.value)} required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Minimum order (kg)</label>
            <Input type="number" min={1} value={form.minOrderKg} onChange={(e) => update("minOrderKg", e.target.value)} required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Delivery charge (BDT)</label>
            <Input type="number" min={0} value={form.deliveryCharge} onChange={(e) => update("deliveryCharge", e.target.value)} required />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving || loadingCrops}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {initial ? "Update batch" : "Publish batch"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
