"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Loader2, LockKeyhole, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { BatchForm } from "@/components/dashboard/operator/batch-form"
import { BatchOrders } from "@/components/dashboard/operator/batch-orders"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/providers/auth-provider"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
import { harvestDateLabel } from "@/lib/batches"
import { formatBdt } from "@/lib/krishi"
import type { Batch, BatchStatus } from "@/lib/types"

type BatchResponse = { success: boolean; data: Batch; message?: string }

const STATUS_LABEL: Record<BatchStatus, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

const NEXT_STATUSES: Partial<Record<BatchStatus, BatchStatus[]>> = {
  open: ["dispatched", "cancelled"],
  dispatched: ["delivered"],
  delivered: [],
  cancelled: [],
}

function statusVariant(status: BatchStatus) {
  if (status === "open") return "default" as const
  if (status === "cancelled") return "destructive" as const
  if (status === "delivered") return "secondary" as const
  return "outline" as const
}

export default function OperatorBatchDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user, isPending } = useAuth()

  // undefined = loading, null = not found
  const [batch, setBatch] = React.useState<Batch | null | undefined>(undefined)
  const [updating, setUpdating] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [confirmAction, setConfirmAction] = React.useState<"cancel" | "delete" | null>(null)

  React.useEffect(() => {
    let cancelled = false
    setBatch(undefined)

    apiFetch<BatchResponse>(`/api/v1/batches/${params.id}`)
      .then((res) => {
        if (!cancelled) setBatch(res.data)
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

  const isOwner = Boolean(
    batch && user && (user.role === "admin" || user.email === batch.operatorEmail),
  )

  async function updateStatus(next: BatchStatus) {
    if (!batch) return
    setUpdating(true)
    try {
      const isCancel = next === "cancelled"
      const res = await apiFetch<BatchResponse>(
        isCancel
          ? `/api/v1/batches/${batch._id}/cancel`
          : `/api/v1/batches/${batch._id}/status`,
        { method: "PATCH", json: isCancel ? {} : { status: next } },
      )
      setBatch(res.data)
      toast.success(res.message || `Batch moved to ${STATUS_LABEL[next]}.`)
      router.refresh()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update batch status."))
    } finally {
      setUpdating(false)
    }
  }

  async function runConfirmedAction() {
    if (!batch || !confirmAction) return

    if (confirmAction === "cancel") {
      setConfirmAction(null)
      await updateStatus("cancelled")
      return
    }

    setDeleting(true)
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/v1/batches/${batch._id}`,
        { method: "DELETE" },
      )
      toast.success(res.message || "Batch deleted.")
      router.push("/dashboard/operator/my-batches")
      router.refresh()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete batch."))
    } finally {
      setDeleting(false)
      setConfirmAction(null)
    }
  }

  if (isPending || batch === undefined) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading" />
      </div>
    )
  }

  if (batch === null) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border-strong bg-card p-10 text-center">
        <h1 className="font-heading text-2xl font-semibold text-foreground">Batch not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This batch may have been removed or the link is incorrect.
        </p>
        <Link
          href="/dashboard/operator/my-batches"
          className={buttonVariants({ className: "mt-6 rounded-lg" })}
        >
          Back to my batches
        </Link>
      </div>
    )
  }

  if (!isOwner) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-warning/30 bg-card p-10 text-center">
        <LockKeyhole className="mx-auto size-8 text-warning" aria-hidden="true" />
        <h1 className="mt-4 font-heading text-2xl font-semibold text-foreground">
          This batch belongs to another operator
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You can only manage harvest batches published by your account.
        </p>
        <Link
          href="/dashboard/operator/my-batches"
          className={buttonVariants({ className: "mt-6 rounded-lg" })}
        >
          Back to my batches
        </Link>
      </div>
    )
  }

  const allowed = NEXT_STATUSES[batch.status] ?? []
  const editAllowed = batch.status === "open"

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard/operator/my-batches"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            My batches
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
              {batch.title}
            </h1>
            <Badge variant={statusVariant(batch.status)}>{STATUS_LABEL[batch.status]}</Badge>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {batch.cropName} · {batch.district} · Harvest {harvestDateLabel(batch.harvestDate)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Available</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {batch.availableKg}/{batch.totalKg} kg
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Price</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {formatBdt(batch.pricePerKg)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Minimum order</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {batch.minOrderKg} kg
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Delivery charge</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {formatBdt(batch.deliveryCharge)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fulfilment status</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-7 text-muted-foreground">
            Moving a batch also moves all related paid orders. Delivered and cancelled
            batches are final.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {allowed.length === 0 ? (
              <p className="text-sm font-medium text-muted-foreground">
                No further status changes are available for this batch.
              </p>
            ) : (
              allowed.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={status === "cancelled" ? "destructive" : "default"}
                  disabled={updating || deleting}
                  onClick={() =>
                    status === "cancelled" ? setConfirmAction("cancel") : updateStatus(status)
                  }
                >
                  {status === "cancelled" ? "Cancel batch" : `Mark ${STATUS_LABEL[status].toLowerCase()}`}
                </Button>
              ))
            )}
            {batch.status === "open" && (
              <Button
                size="sm"
                variant="outline"
                disabled={updating || deleting}
                onClick={() => setConfirmAction("delete")}
                className="ml-auto text-danger"
              >
                <Trash2 aria-hidden="true" />
                Delete batch
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <BatchOrders batchId={batch._id} />

      {editAllowed ? (
        <BatchForm initial={batch} onUpdated={setBatch} />
      ) : (
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground">
            This batch can no longer be edited because it is no longer open.
          </CardContent>
        </Card>
      )}

      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 id="confirm-action-title" className="font-heading text-xl font-semibold text-foreground">
              {confirmAction === "cancel" ? "Cancel this batch?" : "Delete this batch?"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {confirmAction === "cancel"
                ? "All paid orders for this batch will become Refund Pending. This cannot be undone."
                : "The batch can only be deleted if it has no confirmed orders. This cannot be undone."}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setConfirmAction(null)}
                disabled={updating || deleting}
              >
                Keep batch
              </Button>
              <Button
                variant="destructive"
                onClick={runConfirmedAction}
                disabled={updating || deleting}
              >
                {updating || deleting ? <Loader2 className="size-4 animate-spin" /> : null}
                {confirmAction === "cancel" ? "Cancel batch" : "Delete batch"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
