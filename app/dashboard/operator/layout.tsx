"use client"

import { DashboardShell } from "@/components/layout/dashboard-shell"
import { OperatorVerificationBanner } from "@/components/layout/operator-verification-banner"

export default function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DashboardShell requiredRole="operator">
      <OperatorVerificationBanner />
      {children}
    </DashboardShell>
  )
}
