import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Batches" }

export default function AdminBatchesPage() {
  return (
    <DashboardPlaceholder
      title="All harvest batches"
      description="Monitor every batch across the platform and its fulfilment status."
    />
  )
}
