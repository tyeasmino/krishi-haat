"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format, isBefore, parseISO, startOfDay } from "date-fns"
import {
  CalendarDays,
  CircleDollarSign,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Package,
  Save,
  Sparkles,
  Sprout,
  Tag,
} from "lucide-react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/components/providers/auth-provider"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import type { Batch, Crop } from "@/lib/types"
import { cn } from "@/lib/utils"

type CropsResponse = { success: boolean; data: Crop[] }
type BatchResponse = { success: boolean; data: Batch; message?: string }
type DescriptionResponse = { success: boolean; data: { description: string } }
type PriceResponse = { success: boolean; data: { suggestion: string } }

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

function parseDateValue(value: string) {
  if (!value) return undefined
  const date = parseISO(value)
  return Number.isNaN(date.getTime()) ? undefined : date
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

type SectionIcon = React.ComponentType<{ className?: string }>

function FormSection({
  step,
  title,
  description,
  icon: Icon,
  children,
}: {
  step: string
  title: string
  description: string
  icon: SectionIcon
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-[0_20px_60px_-34px_var(--shadow-color)] sm:p-6">
      <div className="flex items-start gap-3 border-b border-border/60 pb-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            Step {step}
          </p>
          <h2 className="mt-0.5 font-heading text-lg font-semibold text-foreground">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="grid gap-4 pt-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({
  label,
  htmlFor,
  hint,
  className,
  children,
}: {
  label: string
  htmlFor?: string
  hint?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function PreviewRow({
  icon: Icon,
  label,
  value,
}: {
  icon: SectionIcon
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </span>
      <span className="max-w-[62%] truncate font-medium text-foreground">{value}</span>
    </div>
  )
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
  const [dateOpen, setDateOpen] = React.useState(false)
  const [aiQuality, setAiQuality] = React.useState("")
  const [aiBusy, setAiBusy] = React.useState<"description" | "price" | null>(null)
  const [priceSuggestion, setPriceSuggestion] = React.useState("")
  const today = React.useMemo(() => startOfDay(new Date()), [])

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

  function aiCropName() {
    const selected = crops.find((c) => c._id === form.cropId)
    return selected?.name ?? form.title.trim().split(",")[0].trim()
  }

  async function runAi(kind: "description" | "price") {
    const crop = aiCropName()
    const district = form.district.trim()
    if (!crop || !district) {
      toast.error("Select a crop and enter a district before using the AI helper.")
      return
    }

    setAiBusy(kind)
    setPriceSuggestion("")
    try {
      const quality = aiQuality.trim() || "Fresh, carefully packed farm harvest"
      if (kind === "description") {
        const res = await apiFetch<DescriptionResponse>("/api/v1/ai/write-description", {
          method: "POST",
          json: { crop, district, quality },
        })
        update("description", res.data.description.trim())
        toast.success("AI description added to your batch.")
      } else {
        const res = await apiFetch<PriceResponse>("/api/v1/ai/suggest-price", {
          method: "POST",
          json: { crop, district, quality },
        })
        setPriceSuggestion(res.data.suggestion.trim())
        toast.success("AI price suggestion is ready.")
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "The AI helper is unavailable right now."))
    } finally {
      setAiBusy(null)
    }
  }

  const suggestedPriceMatch = priceSuggestion.match(/\d+(?:\.\d+)?/)

  function applySuggestedPrice() {
    if (!suggestedPriceMatch) return
    update("pricePerKg", suggestedPriceMatch[0])
    setPriceSuggestion("")
    toast.success("Suggested price applied.")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.cropId) {
      toast.error("Please select a crop.")
      return
    }

    const harvestDate = parseDateValue(form.harvestDate)
    if (!harvestDate) {
      toast.error("Please select a valid harvest date.")
      return
    }
    if (isBefore(startOfDay(harvestDate), today)) {
      toast.error("Harvest date cannot be in the past.")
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

  const selectedCrop = crops.find((crop) => crop._id === form.cropId)
  const harvestDate = parseDateValue(form.harvestDate)
  const totalKg = Number(form.totalKg)
  const pricePerKg = Number(form.pricePerKg)
  const minOrderKg = Number(form.minOrderKg)
  const batchValue = totalKg > 0 && pricePerKg > 0 ? totalKg * pricePerKg : 0
  const minOrderValue = minOrderKg > 0 && pricePerKg > 0 ? minOrderKg * pricePerKg : 0

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="space-y-5">
        <FormSection
          step="01"
          title="Harvest identity"
          description="What you are harvesting and how buyers will recognise it."
          icon={Sprout}
        >
          <Field
            label="Crop"
            className="sm:col-span-2"
            hint={initial ? "Crop cannot be changed while the batch is open." : undefined}
          >
            <Select
              value={form.cropId || undefined}
              onValueChange={(value) => handleCropChange(value ?? "")}
              disabled={Boolean(initial)}
            >
              <SelectTrigger className="h-10 w-full rounded-lg px-3">
                <SelectValue placeholder={loadingCrops ? "Loading crops…" : "Select an active crop"}>
                  {(value) => {
                    if (!value) return loadingCrops ? "Loading crops…" : "Select an active crop"
                    const crop = crops.find((item) => item._id === value)
                    return crop ? `${crop.name} (${crop.category})` : "Select an active crop"
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {crops.map((crop) => (
                  <SelectItem key={crop._id} value={crop._id}>
                    {crop.name} ({crop.category})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Batch title" htmlFor="batch-title" className="sm:col-span-2">
            <Input
              id="batch-title"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="Rajshahi Himsagar, early harvest"
              className="h-10"
              required
            />
          </Field>

          <Field label="Description" htmlFor="batch-description" className="sm:col-span-2">
            <textarea
              id="batch-description"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Farm, quality, packing and delivery details…"
              required
              className="min-h-28 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </Field>
        </FormSection>

        <FormSection
          step="AI"
          title="AI harvest helper"
          description="Draft a description or get a fair-price idea from live KrishiHaat batches."
          icon={Sparkles}
        >
          <div className="space-y-3 sm:col-span-2">
            <Field label="Quality note / keywords (optional)" htmlFor="batch-ai-quality">
              <Input
                id="batch-ai-quality"
                value={aiQuality}
                onChange={(e) => setAiQuality(e.target.value)}
                placeholder="Ripe, hand-picked, packed in 5 kg baskets…"
                className="h-10"
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => runAi("description")}
                disabled={aiBusy !== null}
              >
                {aiBusy === "description" ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles aria-hidden="true" />
                )}
                {aiBusy === "description" ? "Writing…" : "Write description with AI"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => runAi("price")}
                disabled={aiBusy !== null}
              >
                {aiBusy === "price" ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <CircleDollarSign aria-hidden="true" />
                )}
                {aiBusy === "price" ? "Checking prices…" : "Suggest a fair price"}
              </Button>
            </div>
            {priceSuggestion && (
              <div className="rounded-xl border border-primary/25 bg-primary/5 p-3 text-xs leading-6 text-foreground">
                <p className="font-semibold text-primary">AI price suggestion</p>
                <p className="mt-1 whitespace-pre-wrap">{priceSuggestion}</p>
                {suggestedPriceMatch && (
                  <Button
                    type="button"
                    size="sm"
                    className="mt-3"
                    onClick={applySuggestedPrice}
                  >
                    Use ৳{suggestedPriceMatch[0]}/kg
                  </Button>
                )}
              </div>
            )}
          </div>
        </FormSection>

        <FormSection
          step="02"
          title="Media & location"
          description="Where the harvest comes from and when it will be picked."
          icon={MapPin}
        >
          <Field label="Image URL" htmlFor="batch-image">
            <Input
              id="batch-image"
              value={form.image}
              onChange={(e) => update("image", e.target.value)}
              placeholder="https://..."
              className="h-10"
              required
            />
          </Field>

          <Field label="District" htmlFor="batch-district">
            <Input
              id="batch-district"
              value={form.district}
              onChange={(e) => update("district", e.target.value)}
              placeholder="Rajshahi"
              className="h-10"
              required
            />
          </Field>

          <Field
            label="Expected harvest date"
            className="sm:col-span-2"
            hint="Expected picking date. Buyers can pre-order until this date; past dates are blocked."
          >
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger
                type="button"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 w-full justify-start rounded-lg px-3 text-left font-normal",
                  !form.harvestDate && "text-muted-foreground",
                )}
              >
                <CalendarDays aria-hidden="true" />
                {harvestDate ? format(harvestDate, "PPP") : "Pick a harvest date"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={harvestDate}
                  onSelect={(date) => {
                    if (!date) return
                    update("harvestDate", format(date, "yyyy-MM-dd"))
                    setDateOpen(false)
                  }}
                  disabled={{ before: today }}
                  startMonth={today}
                  defaultMonth={harvestDate ?? today}
                  autoFocus
                />
              </PopoverContent>
            </Popover>
          </Field>
        </FormSection>

        <FormSection
          step="03"
          title="Pricing & quantity"
          description="Stock available and the smallest order a buyer can place."
          icon={CircleDollarSign}
        >
          <Field label="Total stock (kg)" htmlFor="batch-total">
            <Input
              id="batch-total"
              type="number"
              min={1}
              value={form.totalKg}
              onChange={(e) => update("totalKg", e.target.value)}
              className="h-10"
              required
            />
          </Field>
          <Field label="Price per kg (BDT)" htmlFor="batch-price">
            <Input
              id="batch-price"
              type="number"
              min={1}
              value={form.pricePerKg}
              onChange={(e) => update("pricePerKg", e.target.value)}
              className="h-10"
              required
            />
          </Field>
          <Field label="Minimum order (kg)" htmlFor="batch-min">
            <Input
              id="batch-min"
              type="number"
              min={1}
              value={form.minOrderKg}
              onChange={(e) => update("minOrderKg", e.target.value)}
              className="h-10"
              required
            />
          </Field>
          <Field label="Delivery charge (BDT)" htmlFor="batch-delivery">
            <Input
              id="batch-delivery"
              type="number"
              min={0}
              value={form.deliveryCharge}
              onChange={(e) => update("deliveryCharge", e.target.value)}
              className="h-10"
              required
            />
          </Field>
        </FormSection>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6">
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_20px_60px_-34px_var(--shadow-color)]">
          <div
            className={cn(
              "relative grid h-32 place-items-center bg-muted bg-cover bg-center",
              !form.image && "bg-[radial-gradient(circle_at_top_left,var(--primary)_0,transparent_60%)]",
            )}
            style={form.image ? { backgroundImage: `url("${form.image}")` } : undefined}
          >
            {!form.image && <ImageIcon className="size-8 text-primary/40" aria-hidden="true" />}
            <span className="absolute bottom-3 left-3 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground">
              Live preview
            </span>
          </div>
          <div className="space-y-4 p-5">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-primary uppercase">
                <Tag className="size-3" aria-hidden="true" />
                {selectedCrop ? `${selectedCrop.name} · ${selectedCrop.category}` : "Select a crop"}
              </p>
              <h3 className="mt-1.5 line-clamp-2 font-heading text-base font-semibold text-foreground">
                {form.title || "Your batch title"}
              </h3>
            </div>

            <div className="space-y-2 border-t border-border/60 pt-4 text-xs">
              <PreviewRow icon={MapPin} label="District" value={form.district || "Not set"} />
              <PreviewRow
                icon={CalendarDays}
                label="Harvest"
                value={harvestDate ? format(harvestDate, "PPP") : "Not set"}
              />
              <PreviewRow icon={Package} label="Stock" value={`${form.totalKg || "0"} kg`} />
              <PreviewRow
                icon={CircleDollarSign}
                label="Price"
                value={pricePerKg > 0 ? `${pricePerKg} BDT/kg` : "Not set"}
              />
            </div>

            {batchValue > 0 && (
              <div className="rounded-xl bg-primary/10 p-3 text-xs">
                <p className="text-muted-foreground">Full batch value</p>
                <p className="mt-0.5 font-heading text-lg font-semibold text-primary">
                  ৳ {batchValue.toLocaleString("en-BD")}
                </p>
                <p className="mt-1 text-muted-foreground">
                  Min order ৳ {minOrderValue.toLocaleString("en-BD")}
                </p>
              </div>
            )}

            <Button type="submit" disabled={saving || loadingCrops} className="w-full rounded-lg">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {initial ? "Update batch" : "Publish batch"}
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-muted/30 p-4 text-xs leading-5 text-muted-foreground">
          <p className="font-semibold text-foreground">Before you publish</p>
          <p className="mt-1">
            Only verified operators can publish. Buyers can see and pre-order the batch as soon as
            it goes live.
          </p>
        </div>
      </aside>
    </form>
  )
}
