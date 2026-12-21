"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Info, Loader2, LockKeyhole, ShoppingBasket } from "lucide-react"
import { toast } from "sonner"

import { SandboxCardHelper } from "@/components/orders/sandbox-card-helper"
import { buttonVariants, Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/components/providers/auth-provider"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { DISTRICTS, formatBdt, type HarvestBatch } from "@/lib/krishi"
import { paymentErrorMessage, redirectToPayment } from "@/lib/payments"
import type { Order } from "@/lib/types"

type OrderResponse = { success: boolean; data: Order; message?: string }

function harvestPassed(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  const endOfToday = new Date()
  endOfToday.setHours(23, 59, 59, 999)
  return date.getTime() < endOfToday.getTime()
}

export function PreOrderForm({
  batch,
  quantity,
}: {
  batch: HarvestBatch
  quantity: number
}) {
  const router = useRouter()
  const { user, isPending } = useAuth()
  const [phone, setPhone] = React.useState("")
  const [district, setDistrict] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (!user) return
    setPhone((current) => current || user.phone || "")
    setDistrict((current) => current || user.district || "Dhaka")
    setAddress((current) => current || user.address || "")
  }, [user])

  const soldOut = batch.availableKg <= 0
  const passed = harvestPassed(batch.harvestDate)
  const notOpen = batch.status !== "open"
  const blocked = soldOut || passed || notOpen

  if (isPending) {
    return (
      <div className="mt-6 flex items-center justify-center py-6">
        <Loader2 className="size-6 animate-spin text-primary" aria-label="Loading" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mt-6">
        <Link
          href={`/login?next=/batches/${batch.id}`}
          className={buttonVariants({ size: "xl", className: "w-full rounded-lg" })}
        >
          Login to pre-order
        </Link>
        <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          You need a buyer account to reserve kilos from this harvest.
        </p>
      </div>
    )
  }

  if (user.role !== "user") {
    return (
      <div className="mt-6 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm leading-6 text-warning">
        Only buyers can place orders. Switch to a buyer account to pre-order this batch.
      </div>
    )
  }

  if (blocked) {
    const reason = soldOut
      ? "This batch is sold out."
      : passed
        ? "The harvest date has passed, so pre-orders are closed."
        : "This batch is no longer open for pre-orders."
    return (
      <div className="mt-6 rounded-xl border border-border-strong bg-muted/40 p-4 text-sm leading-6 text-muted-foreground">
        <strong className="font-semibold text-foreground">Pre-order unavailable.</strong> {reason}
      </div>
    )
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!phone.trim() || !address.trim()) {
      toast.error("Phone and delivery address are required.")
      return
    }

    setSubmitting(true)
    let createdOrderId: string | null = null
    try {
      const res = await apiFetch<OrderResponse>("/api/v1/orders", {
        method: "POST",
        json: {
          batchId: batch.id,
          quantityKg: quantity,
          buyerPhone: phone.trim(),
          deliveryDistrict: district,
          deliveryAddress: address.trim(),
        },
      })

      createdOrderId = res.data._id
      toast.success("Pre-order saved. Opening secure payment…")
      await redirectToPayment(createdOrderId, user?.name)
    } catch (error) {
      // If payment init fails the order is still saved as unpaid. Send the buyer
      // to My orders so they can resume it instead of losing the reservation.
      toast.error(
        createdOrderId
          ? `Order saved, but payment could not start. ${paymentErrorMessage(error)}`
          : getApiErrorMessage(error, "Failed to save pre-order."),
      )
      if (createdOrderId) {
        router.push(`/dashboard/user/orders?created=${createdOrderId}&payment=init-failed`)
        router.refresh()
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 border-t border-border/70 pt-6">
      <p className="flex items-center gap-2 text-sm font-semibold text-card-foreground">
        <ShoppingBasket className="size-4 text-primary" aria-hidden="true" />
        Complete your pre-order
      </p>

      <div className="mt-4 grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Name</span>
            <Input value={user.name} readOnly className="h-10 bg-muted/40" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Email</span>
            <Input value={user.email} readOnly className="h-10 bg-muted/40" />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Phone</span>
          <Input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="01XXXXXXXXX"
            inputMode="tel"
            required
            className="h-10"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Delivery district
            </span>
            <Select value={district} onValueChange={(value) => setDistrict(value ?? "")}>
              <SelectTrigger className="h-10 w-full rounded-lg px-3">
                <SelectValue placeholder="Select district" />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {DISTRICTS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Quantity (kg)
            </span>
            <Input value={quantity} readOnly className="h-10 bg-muted/40 text-center font-semibold" />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Delivery address
          </span>
          <Input
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="House, road, area, city"
            required
            className="h-10"
          />
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/50 p-3 text-sm">
        <span className="text-muted-foreground">Payable now</span>
        <span className="font-heading text-lg font-semibold text-foreground">
          {formatBdt(quantity * batch.pricePerKg + batch.deliveryCharge)}
        </span>
      </div>

      <SandboxCardHelper className="mt-4" />

      <Button type="submit" size="xl" className="mt-4 w-full rounded-lg" disabled={submitting}>
        {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
        {submitting ? "Opening secure checkout…" : "Pre-order & pay"}
      </Button>

      <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        You will be redirected to SSLCommerz to pay securely. Your order is confirmed and
        available kg changes only after the payment is validated.
      </p>
    </form>
  )
}
