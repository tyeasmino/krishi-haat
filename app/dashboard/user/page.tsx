import { BuyerOverviewStats } from "@/components/dashboard/user/buyer-overview-stats"
import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Buyer dashboard" }

export default function UserDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Buyer workspace</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Buyer overview
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track your pre-orders, payments and delivery progress from one place.
        </p>
      </div>

      <BuyerOverviewStats />

      <DashboardPlaceholder
        title="Your pre-orders"
        description="Browse an open harvest and reserve in kilos to see it here."
        action={{ href: "/batches", label: "Browse harvests" }}
      />
    </div>
  )
}
