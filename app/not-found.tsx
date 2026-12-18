import Link from "next/link"
import { ArrowLeft, Sprout } from "lucide-react"

import { Logo } from "@/components/layout/logo"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 text-center">
      <Logo />
      <div className="mt-12 inline-flex size-20 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Sprout className="size-10" aria-hidden="true" />
      </div>
      <p className="mt-8 font-heading text-6xl font-semibold tracking-tight text-foreground">
        404
      </p>
      <h1 className="mt-3 font-heading text-2xl font-semibold text-foreground">
        This field doesn&apos;t exist
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        The page you&apos;re looking for may have been moved, or the harvest link is
        no longer available.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-8 rounded-lg" })}>
        <ArrowLeft aria-hidden="true" />
        Back to home
      </Link>
    </div>
  )
}
