import { PaymentHistory } from "@/components/dashboard/payment-history"

export const metadata = { title: "Transactions" }

export default function AdminTransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Admin workspace</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Transactions
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review valid, failed and cancelled SSLCommerz payment records across the platform.
        </p>
      </div>
      <PaymentHistory scope="admin" />
    </div>
  )
}
