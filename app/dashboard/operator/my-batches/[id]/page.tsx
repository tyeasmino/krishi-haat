import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Batch details" }

export default function OperatorBatchDetailPage() {
  return (
    <DashboardPlaceholder
      title="Batch details"
      description="See the buyer list for this batch and update its fulfilment status."
      action={{ href: "/dashboard/operator/my-batches", label: "Back to my batches" }}
    />
  )
}
