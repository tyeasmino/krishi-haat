"use client"

import { DashboardShell } from "@/components/layout/dashboard-shell"

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardShell requiredRole="admin">{children}</DashboardShell>
}
