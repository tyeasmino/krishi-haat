import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Payment history" }

export default function PaymentsPage() {
  return (
    <DashboardPlaceholder
      title="Payment history"
      description="Every SSLCommerz transaction linked to your pre-orders appears here."
      action={{ href: "/batches", label: "Browse harvests" }}
    />
  )
}
