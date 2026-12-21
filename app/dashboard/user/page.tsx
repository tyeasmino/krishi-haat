import { BuyerOverview } from "@/components/dashboard/user/buyer-overview"

export const metadata = { title: "Buyer dashboard" }

export default function UserDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Buyer workspace</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground">
            Buyer overview
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track your pre-orders, payments and delivery progress from one place.
          </p>
        </div>
      </div>

      <BuyerOverview />
    </div>
  )
}
