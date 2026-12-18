import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "My orders" }

export default function OrdersPage() {
  return (
    <DashboardPlaceholder
      title="My orders"
      description="Track your pre-orders from confirmed to dispatched and delivered."
      action={{ href: "/batches", label: "Find a harvest" }}
    />
  )
}
