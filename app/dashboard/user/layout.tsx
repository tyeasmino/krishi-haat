"use client"

import { DashboardShell } from "@/components/layout/dashboard-shell"

export default function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardShell requiredRole="user">{children}</DashboardShell>
}
