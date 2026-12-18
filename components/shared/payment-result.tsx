import Link from "next/link"
import { AlertTriangle, ArrowRight, CheckCircle2, XCircle } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Result = "success" | "fail" | "cancel"

const CONTENT: Record<
  Result,
  { icon: typeof CheckCircle2; title: string; description: string; tone: string }
> = {
  success: {
    icon: CheckCircle2,
    title: "Payment successful",
    description:
      "Your pre-order is confirmed and the harvest batch has been updated. Track it anytime from your dashboard.",
    tone: "text-success bg-success/10",
  },
  fail: {
    icon: XCircle,
    title: "Payment failed",
    description:
      "The transaction was not completed. No kilos were deducted from the batch. You can try again from the batch page.",
    tone: "text-danger bg-danger/10",
  },
  cancel: {
    icon: AlertTriangle,
    title: "Payment cancelled",
    description:
      "You cancelled the checkout. Your order was not confirmed and no payment was captured.",
    tone: "text-warning bg-warning/10",
  },
}

export function PaymentResult({ result }: { result: Result }) {
  const { icon: Icon, title, description, tone } = CONTENT[result]

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:py-28">
      <span className={cn("inline-flex size-20 items-center justify-center rounded-full", tone)}>
        <Icon className="size-10" aria-hidden="true" />
      </span>
      <h1 className="mt-8 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 max-w-lg text-base leading-8 text-muted-foreground">
        {description}
      </p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link href="/batches" className={buttonVariants({ className: "rounded-lg" })}>
          Browse harvests
          <ArrowRight aria-hidden="true" />
        </Link>
        <Link
          href="/dashboard/user/orders"
          className={buttonVariants({ variant: "outline", className: "rounded-lg" })}
        >
          View my orders
        </Link>
      </div>
    </div>
  )
}
