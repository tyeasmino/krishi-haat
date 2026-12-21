/**
 * Public SSLCommerz sandbox test data. This is copied to the clipboard when a
 * buyer is redirected to the hosted checkout; the gateway page itself is on a
 * different origin, so its inputs cannot be filled by our application.
 */
export const SANDBOX_CARD = {
  network: "VISA",
  cardNumber: "4111111111111111",
  expiry: "12/26",
  cvv: "111",
  otp: "111111",
} as const

export const SANDBOX_CARD_TEXT = [
  `Card: ${SANDBOX_CARD.network}`,
  `Number: ${SANDBOX_CARD.cardNumber}`,
  `Expiry: ${SANDBOX_CARD.expiry}`,
  `CVV: ${SANDBOX_CARD.cvv}`,
  `OTP: ${SANDBOX_CARD.otp}`,
].join("\n")

/** Message channel used by the local browser extension helper. */
const AUTOFILL_SOURCE = "krishihaat-ssl-autofill"

/**
 * Sends only the buyer name to the helper, which pre-fills the card holder
 * field on the hosted SSLCommerz sandbox page. No card data is sent.
 */
export function announceSandboxCustomerName(name?: string | null) {
  if (typeof window === "undefined" || !name) return
  window.postMessage(
    { source: AUTOFILL_SOURCE, type: "SET_CUSTOMER_NAME", name },
    window.location.origin,
  )
}

function fallbackCopy(text: string) {
  if (typeof document === "undefined") return false
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.top = "0"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  let copied = false
  try {
    copied = document.execCommand("copy")
  } catch {
    copied = false
  }
  document.body.removeChild(textarea)
  return copied
}

export async function copySandboxCardDetails() {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(SANDBOX_CARD_TEXT)
      return true
    } catch {
      // Fall back for insecure LAN origins where the Clipboard API is blocked.
    }
  }
  return fallbackCopy(SANDBOX_CARD_TEXT)
}
