import type { Metadata } from "next"
import { Fraunces, Manrope } from "next/font/google"

import "./globals.css"
import { AuthProvider } from "@/components/providers/auth-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
})

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "KrishiHaat — Pre-order this season's harvest, straight from the farmer",
    template: "%s · KrishiHaat",
  },
  description:
    "KrishiHaat is a farm-to-home harvest pre-order platform. Reserve mangoes, lychees, aromatic rice, honey and more in kilos from verified farmer groups across Bangladesh — fresh, traceable and delivered after harvest.",
  keywords: [
    "KrishiHaat",
    "harvest pre-order",
    "farm to home",
    "Bangladesh farmers",
    "Himsagar mango",
    "organic produce",
    "SSLCommerz",
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans antialiased", manrope.variable, fraunces.variable)}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
