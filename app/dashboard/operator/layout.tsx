import { OperatorVerificationBanner } from "@/components/layout/operator-verification-banner"
import { RoleGuard } from "@/components/layout/role-guard"

export default function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RoleGuard requiredRole="operator">
      <OperatorVerificationBanner />
      {children}
    </RoleGuard>
  )
}
