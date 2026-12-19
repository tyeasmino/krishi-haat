// Default to same-origin so Next.js rewrites can proxy requests and session cookies
// are included reliably in dev/LAN. Set NEXT_PUBLIC_API_PROXY_BASE_URL only if you
// intentionally want direct cross-origin API calls.
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_PROXY_BASE_URL ?? "").replace(/\/$/, "")

type ApiOptions = RequestInit & { json?: unknown }

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, message: string, data: unknown) {
    super(message)
    this.status = status
    this.data = data
  }
}

export async function apiFetch<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { json, headers, ...init } = options
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
    headers: {
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(headers ?? {}),
    },
    body: json !== undefined ? JSON.stringify(json) : init.body,
  })

  const isJson = res.headers.get("content-type")?.includes("application/json")
  const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null)

  if (!res.ok) {
    const message =
      data && typeof data === "object" && "message" in data && typeof data.message === "string"
        ? data.message
        : `Request failed (${res.status})`
    throw new ApiError(res.status, message, data)
  }

  return data as T
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}
