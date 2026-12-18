import { DashboardPlaceholder } from "@/components/layout/dashboard-shell"

export const metadata = { title: "Users" }

export default function AdminUsersPage() {
  return (
    <DashboardPlaceholder
      title="User management"
      description="Review accounts and verify operators before they can post batches."
    />
  )
}
