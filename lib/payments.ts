import { apiFetch, getApiErrorMessage } from "@/lib/api"
import type { PaymentInitResult } from "@/lib/types"

type InitResponse = {
  success: boolean
  data: PaymentInitResult
  message?: string
}

/**
 * Starts the hosted checkout for a saved pending order.
 * The server owns the amount and the callback URLs; the browser only follows
 * the gateway URL returned by the API.
 */
export async function startPayment(orderId: string): Promise<PaymentInitResult> {
  const res = await apiFetch<InitResponse>("/api/v1/payments/init", {
    method: "POST",
    json: { orderId },
  })

  if (!res.data?.gatewayUrl) throw new Error("The payment gateway did not return a checkout URL.")
  return res.data
}

export async function redirectToPayment(orderId: string) {
  const session = await startPayment(orderId)
  window.location.assign(session.gatewayUrl)
  return session
}

export function paymentErrorMessage(error: unknown) {
  return getApiErrorMessage(error, "Could not start the payment session.")
}
