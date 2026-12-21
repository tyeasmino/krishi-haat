import { AdminOverview } from "@/components/dashboard/admin/admin-overview"

export const metadata = { title: "Admin dashboard" }

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Admin workspace</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Platform overview
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Aggregated harvest, order and payment analytics across KrishiHaat.
        </p>
      </div>

      <AdminOverview />
    </div>
  )
}
