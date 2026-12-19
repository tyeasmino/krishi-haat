import { UsersManager } from "@/components/dashboard/admin/users-manager"

export const metadata = { title: "Users" }

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Users
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage buyers, operators, and admins. Verify operators to allow batch posting.
        </p>
      </div>
      <UsersManager />
    </div>
  )
}
