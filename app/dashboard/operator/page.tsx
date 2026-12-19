import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"
import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"
import { OperatorPendingCard } from "@/components/dashboard/operator-pending-card"

export const metadata = { title: "Operator dashboard" }

export default function OperatorDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Operator workspace</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Operator overview
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track your harvest batches, orders, and delivery progress from one place.
        </p>
      </div>

      <OperatorPendingCard />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard label="Active batches" value="0" hint="Open for pre-order" icon="sprout" />
        <DashboardStatCard label="Confirmed orders" value="0" hint="Paid by buyers" icon="clipboard" />
        <DashboardStatCard label="Dispatched" value="0" hint="On the way" icon="truck" />
        <DashboardStatCard label="All batches" value="0" hint="Lifetime batches" icon="boxes" />
      </div>
      <DashboardPlaceholder
        title="Manage your harvests"
        description="Create a batch once your account is verified by an admin."
        action={{ href: "/dashboard/operator/add-batch", label: "Add a batch" }}
      />
    </div>
  )
}
