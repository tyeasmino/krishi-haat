import { PaymentHistory } from "@/components/dashboard/payment-history"

export const metadata = { title: "Payment history" }

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Buyer workspace</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Payment history
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Every SSLCommerz transaction linked to your pre-orders appears here.
        </p>
      </div>
      <PaymentHistory scope="my" />
    </div>
  )
}
