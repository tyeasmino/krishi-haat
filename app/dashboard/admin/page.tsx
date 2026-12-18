import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"
import { DashboardStatCard } from "@/components/layout/dashboard-stat-card"

export const metadata = { title: "Admin dashboard" }

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
        Platform overview
      </h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard label="Users" value="0" hint="Buyers, operators, admins" icon="users" />
        <DashboardStatCard label="Crops" value="0" hint="Master crop list" icon="leaf" />
        <DashboardStatCard label="Batches" value="0" hint="All harvest batches" icon="boxes" />
        <DashboardStatCard label="Transactions" value="0" hint="SSLCommerz records" icon="wallet" />
      </div>
      <DashboardPlaceholder
        title="Platform management"
        description="Verify operators, manage crops and users, and monitor all harvests and payments."
      />
    </div>
  )
}
