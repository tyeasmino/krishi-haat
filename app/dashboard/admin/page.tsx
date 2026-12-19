import { AdminOverviewStats } from "@/components/dashboard/admin/admin-overview-stats"
import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Admin dashboard" }

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
        Platform overview
      </h1>
      <AdminOverviewStats />
      <DashboardPlaceholder
        title="Platform management"
        description="Verify operators, manage crops and users, and monitor all harvests and payments."
      />
    </div>
  )
}
