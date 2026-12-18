import { PaymentResult } from "@/components/shared/payment-result"

export const metadata = { title: "Payment failed" }

export default function PaymentFailPage() {
  return <PaymentResult result="fail" />
}
