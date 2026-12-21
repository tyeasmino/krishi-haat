import { Suspense } from "react"
import { Loader2 } from "lucide-react"

import { PaymentResult } from "@/components/shared/payment-result"

export const metadata = { title: "Payment successful" }

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60dvh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading" />
        </div>
      }
    >
      <PaymentResult result="success" />
    </Suspense>
  )
}
