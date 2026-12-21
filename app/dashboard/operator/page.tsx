import { OperatorOverview } from "@/components/dashboard/operator/operator-overview"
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
      <OperatorOverview />
    </div>
  )
}
