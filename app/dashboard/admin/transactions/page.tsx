import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Transactions" }

export default function AdminTransactionsPage() {
  return (
    <DashboardPlaceholder
      title="Transactions"
      description="Review valid, failed and cancelled SSLCommerz payment records."
    />
  )
}
