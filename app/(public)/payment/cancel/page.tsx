import { PaymentResult } from "@/components/shared/payment-result"

export const metadata = { title: "Payment cancelled" }

export default function PaymentCancelPage() {
  return <PaymentResult result="cancel" />
}
