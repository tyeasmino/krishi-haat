import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Add batch" }

export default function AddBatchPage() {
  return (
    <DashboardPlaceholder
      title="Add a harvest batch"
      description="Publish a crop, expected harvest date, total kilos, price per kg, minimum order and delivery charge."
      action={{ href: "/dashboard/operator/my-batches", label: "View my batches" }}
    />
  )
}
