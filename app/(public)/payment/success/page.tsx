import { PaymentResult } from "@/components/shared/payment-result"

export const metadata = { title: "Payment successful" }

export default function PaymentSuccessPage() {
  return <PaymentResult result="success" />
}
