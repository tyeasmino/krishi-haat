import { RoleGuard } from "@/components/layout/role-guard"

export default function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <RoleGuard requiredRole="user">{children}</RoleGuard>
}
