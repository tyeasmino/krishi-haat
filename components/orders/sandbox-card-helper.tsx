"use client"

import * as React from "react"
import { Check, Copy, CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SANDBOX_CARD, copySandboxCardDetails } from "@/lib/sandbox-card"
import { cn } from "@/lib/utils"

export function SandboxCardHelper({ className }: { className?: string }) {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    const ok = await copySandboxCardDetails()
    if (ok) setCopied(true)
  }

  return (
    <div
      className={cn(
        "rounded-xl border border-primary/25 bg-primary/5 p-4 text-left",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <CreditCard className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">SSLCommerz sandbox test card</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            With the local browser helper installed, these fields and the OTP fill themselves.
            Your name comes from your KrishiHaat profile. Otherwise, the details are copied to
            your clipboard when checkout opens.
          </p>

          <dl className="mt-3 grid gap-x-4 gap-y-1 font-mono text-xs text-foreground sm:grid-cols-2">
            <div>
              <dt className="inline font-sans text-muted-foreground">Card </dt>
              <dd className="inline">{SANDBOX_CARD.cardNumber}</dd>
            </div>
            <div>
              <dt className="inline font-sans text-muted-foreground">Expiry </dt>
              <dd className="inline">{SANDBOX_CARD.expiry}</dd>
            </div>
            <div>
              <dt className="inline font-sans text-muted-foreground">CVV </dt>
              <dd className="inline">{SANDBOX_CARD.cvv}</dd>
            </div>
            <div>
              <dt className="inline font-sans text-muted-foreground">OTP </dt>
              <dd className="inline">{SANDBOX_CARD.otp}</dd>
            </div>
          </dl>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-3 rounded-lg"
            onClick={handleCopy}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? "Copied card + OTP" : "Copy card + OTP"}
          </Button>
        </div>
      </div>
    </div>
  )
}
