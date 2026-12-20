"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Check,
  Info,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react"

import { PreOrderForm } from "@/components/orders/pre-order-form"
import { BatchCard } from "@/components/shared/batch-card"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { toHarvestBatch, toHarvestBatches } from "@/lib/batches"
import { formatBdt, formatKg, soldPercent, type HarvestBatch } from "@/lib/krishi"
import type { Batch } from "@/lib/types"

type BatchResponse = { success: boolean; data: Batch }
type BatchesResponse = { success: boolean; data: Batch[] }

export default function BatchDetailsPage() {
  const params = useParams<{ id: string }>()

  // undefined = loading, null = not found
  const [batch, setBatch] = React.useState<HarvestBatch | null | undefined>(undefined)
  const [related, setRelated] = React.useState<HarvestBatch[]>([])
  const [quantity, setQuantity] = React.useState(5)
  const [quantityDraft, setQuantityDraft] = React.useState("5")

  React.useEffect(() => {
    let cancelled = false
    setBatch(undefined)

    Promise.all([
      apiFetch<BatchResponse>(`/api/v1/batches/${params.id}`),
      apiFetch<BatchesResponse>("/api/v1/batches").catch(() => ({ data: [] })),
    ])
      .then(([detailRes, listRes]) => {
        if (cancelled) return
        const nextBatch = toHarvestBatch(detailRes.data)
        setBatch(nextBatch)
        setQuantity(nextBatch.minOrderKg)
        setQuantityDraft(String(nextBatch.minOrderKg))
        setRelated(
          toHarvestBatches(listRes.data ?? [])
            .filter((b) => b.id !== nextBatch.id && b.status === "open" && b.availableKg > 0)
            .slice(0, 3),
        )
      })
      .catch((error) => {
        if (cancelled) return
        console.error(getApiErrorMessage(error, "Failed to load batch."))
        setBatch(null)
      })

    return () => {
      cancelled = true
    }
  }, [params.id])

  if (batch === undefined) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading harvest batch…</p>
      </div>
    )
  }

  if (batch === null) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <span className="text-5xl" aria-hidden="true">🥭</span>
        <h1 className="mt-6 font-heading text-3xl font-semibold text-foreground">
          Batch not found
        </h1>
        <p className="mt-3 text-muted-foreground">
          This harvest batch may have been removed or the link is incorrect.
        </p>
        <Link href="/batches" className={buttonVariants({ className: "mt-7 rounded-lg" })}>
          Browse batches
        </Link>
      </div>
    )
  }

  const sold = soldPercent(batch)
  const soldOut = batch.availableKg <= 0
  const subtotal = quantity * batch.pricePerKg
  const total = subtotal + batch.deliveryCharge

  function clamp(next: number) {
    const min = batch!.minOrderKg
    const max = Math.max(min, batch!.availableKg)
    const safe = Math.min(Math.max(next, min), max)
    setQuantity(safe)
    setQuantityDraft(String(safe))
  }

  return (
    <div className="bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Link
          href="/batches"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to all batches
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_20px_60px_-34px_var(--shadow-color)]">
              <Image
                src={batch.image}
                alt={batch.title}
                fill
                priority
                sizes="(min-width: 1024px) 55vw, 90vw"
                className="object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="inline-flex items-center rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  {batch.category}
                </span>
                {soldOut && (
                  <span className="inline-flex items-center rounded-full bg-danger px-3 py-1.5 text-xs font-semibold text-danger-foreground">
                    Sold Out
                  </span>
                )}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-border/70 bg-card p-6 sm:p-8">
              <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">
                {batch.cropName}
              </p>
              <h1 className="mt-2 font-heading text-3xl leading-tight font-semibold tracking-tight text-card-foreground sm:text-4xl">
                {batch.title}
              </h1>
              <p className="mt-4 leading-8 text-muted-foreground">{batch.description}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-4">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">Grown in</p>
                    <p className="font-semibold text-card-foreground">{batch.district}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-4">
                  <CalendarDays className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">Expected harvest</p>
                    <p className="font-semibold text-card-foreground">{batch.harvestDateLabel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-4">
                  <BadgeCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">Farmer group</p>
                    <p className="font-semibold text-card-foreground">{batch.farmName}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-4">
                  <Truck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">Delivery charge</p>
                    <p className="font-semibold text-card-foreground">
                      {formatBdt(batch.deliveryCharge)} flat
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <p className="font-semibold text-card-foreground">Batch highlights</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {batch.highlights.map((h) => (
                    <li
                      key={h}
                      className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-xs font-medium text-success"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-[0_24px_60px_-30px_var(--shadow-color)] sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Price per kg
                  </p>
                  <p className="mt-1 font-heading text-4xl font-semibold tracking-tight text-foreground">
                    {formatBdt(batch.pricePerKg)}
                  </p>
                </div>
                <span className="rounded-full border border-success/25 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                  Pre-order open
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-card-foreground">
                    {formatKg(batch.availableKg)} available
                  </span>
                  <span className="text-muted-foreground">{sold}% pre-ordered</span>
                </div>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label="Batch pre-order progress"
                  aria-valuenow={sold}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-success"
                    style={{ width: `${sold}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Minimum order: {formatKg(batch.minOrderKg)}
                </p>
              </div>

              <div className="mt-7 border-t border-border/70 pt-6">
                <label htmlFor="quantity" className="text-sm font-semibold text-card-foreground">
                  How many kilos?
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => clamp(quantity - 1)}
                    disabled={soldOut || quantity <= batch.minOrderKg}
                    aria-label="Decrease quantity by 1 kg"
                    className="inline-flex size-11 items-center justify-center rounded-lg border border-border-strong bg-background text-foreground transition-colors hover:border-primary/40 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <div className="relative flex-1">
                    <Input
                      id="quantity"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={quantityDraft}
                      disabled={soldOut}
                      onFocus={(event) => event.currentTarget.select()}
                      onChange={(event) => {
                        const raw = event.target.value.replace(/[^0-9]/g, "")
                        setQuantityDraft(raw)
                        const parsed = Number(raw)
                        if (Number.isFinite(parsed) && parsed > 0) {
                          setQuantity(Math.floor(parsed))
                        }
                      }}
                      onBlur={() => {
                        const parsed = Number(quantityDraft)
                        clamp(
                          Number.isFinite(parsed) && parsed > 0
                            ? parsed
                            : batch.minOrderKg,
                        )
                      }}
                      className="h-11 text-center text-base font-semibold"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                      kg
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => clamp(quantity + 1)}
                    disabled={soldOut || quantity >= Math.max(batch.minOrderKg, batch.availableKg)}
                    aria-label="Increase quantity by 1 kg"
                    className="inline-flex size-11 items-center justify-center rounded-lg border border-border-strong bg-background text-foreground transition-colors hover:border-primary/40 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Type an exact number of kilos, or use the + / – buttons to change by 1 kg.
                </p>
              </div>

              <dl className="mt-6 space-y-3 border-t border-border/70 pt-6 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">
                    {quantity} kg × {formatBdt(batch.pricePerKg)}
                  </dt>
                  <dd className="font-medium text-card-foreground">{formatBdt(subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Delivery charge</dt>
                  <dd className="font-medium text-card-foreground">
                    {formatBdt(batch.deliveryCharge)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-border/70 pt-3 text-base">
                  <dt className="font-semibold text-foreground">Estimated total</dt>
                  <dd className="font-heading text-2xl font-semibold text-foreground">
                    {formatBdt(total)}
                  </dd>
                </div>
              </dl>

              <PreOrderForm batch={batch} quantity={quantity} />

              <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                Payment is handled securely by SSLCommerz. Final total is calculated on the server.
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-border/70 bg-card/60 p-5 text-sm leading-6 text-muted-foreground">
              <p className="inline-flex items-center gap-2 font-semibold text-foreground">
                <Info className="size-4 text-primary" aria-hidden="true" />
                Good to know
              </p>
              <p className="mt-2">
                Your order is confirmed after payment validation. The farmer group
                dispatches after harvest and you can track the status in your dashboard.
              </p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16 border-t border-border/70 pt-14">
            <SectionHeading
              eyebrow="More from the farm"
              title="Other open harvests"
            />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BatchCard key={item.id} batch={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
