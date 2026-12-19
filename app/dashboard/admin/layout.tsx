import { RoleGuard } from "@/components/layout/role-guard"

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <RoleGuard requiredRole="admin">{children}</RoleGuard>
}
