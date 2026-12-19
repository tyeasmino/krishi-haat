import { CropsManager } from "@/components/dashboard/admin/crops-manager"

export const metadata = { title: "Crops" }

export default function AdminCropsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Crop management
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create, edit, activate/deactivate crops used to post harvest batches.
        </p>
      </div>
      <CropsManager />
    </div>
  )
}
