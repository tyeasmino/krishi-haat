import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "My batches" }

export default function MyBatchesPage() {
  return (
    <DashboardPlaceholder
      title="My batches"
      description="Track pre-order progress and move batches from open to dispatched, delivered or cancelled."
      action={{ href: "/dashboard/operator/add-batch", label: "Add a batch" }}
    />
  )
}
