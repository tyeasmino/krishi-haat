import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"
import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"

export const metadata = { title: "Buyer dashboard" }

export default function UserDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
        Buyer overview
      </h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard label="Total pre-orders" value="0" hint="Your lifetime orders" icon="clipboard" />
        <DashboardStatCard label="Confirmed" value="0" hint="Paid and confirmed" icon="sprout" />
        <DashboardStatCard label="In transit" value="0" hint="Dispatched batches" icon="truck" />
        <DashboardStatCard label="Payments" value="0" hint="SSLCommerz records" icon="receipt" />
      </div>
      <DashboardPlaceholder
        title="Your pre-orders"
        description="Browse an open harvest and reserve in kilos to see it here."
        action={{ href: "/batches", label: "Browse harvests" }}
      />
    </div>
  )
}
