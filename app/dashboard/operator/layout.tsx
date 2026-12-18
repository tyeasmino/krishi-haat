"use client"

import { DashboardShell } from "@/components/layout/dashboard-shell"

export default function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardShell requiredRole="operator">{children}</DashboardShell>
}
