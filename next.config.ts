import type { NextConfig } from "next"

const defaultApiBase =
  process.env.NODE_ENV === "production"
    ? "https://krishi-haat-server-five.vercel.app"
    : "http://localhost:5000"

const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? defaultApiBase).replace(
  /\/$/,
  ""
)

const nextConfig: NextConfig = {
  // Next.js blocks cross-origin dev assets by default. Without this the site
  // loads from a phone / LAN IP / 127.0.0.1 but React never hydrates, so the
  // mobile menu and theme toggle appear dead. Add more hosts via
  // NEXT_PUBLIC_DEV_ORIGINS="192.168.1.5,my-laptop.local" (comma separated).
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    ...process.env.NEXT_PUBLIC_DEV_ORIGINS?.split(",").map((h) => h.trim()).filter(Boolean) ?? [],
  ],
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiBase}/api/auth/:path*`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${apiBase}/api/v1/:path*`,
      },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
}

export default nextConfig
