import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Crops" }

export default function AdminCropsPage() {
  return (
    <DashboardPlaceholder
      title="Crop management"
      description="Create, edit and deactivate crops used to post harvest batches."
    />
  )
}
