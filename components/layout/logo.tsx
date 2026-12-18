import Link from "next/link"

import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-10 shrink-0 place-items-center rounded-[0.95rem] bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_var(--shadow-color)] ring-1 ring-primary-foreground/15 ring-inset",
        className
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="size-[72%]"
      >
        {/* Handle */}
        <path
          d="M11.4 13.6a4.6 4.6 0 0 1 9.2 0"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Rim */}
        <path
          d="M4.8 13.6h22.4"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Basket body */}
        <path
          d="M6.6 16.6h18.8l-2 8.6a3 3 0 0 1-2.9 2.2H11.5a3 3 0 0 1-2.9-2.2l-2-8.6Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Weave */}
        <path
          d="M12 17.4v8M20 17.4v8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.5"
        />
        {/* Leaf tucked into the basket */}
        <path
          d="M24.6 13.4c0-3.9 3.1-7 7-7 0 3.9-3.1 7-7 7Z"
          fill="var(--harvest)"
        />
      </svg>
    </span>
  )
}

interface LogoProps {
  className?: string
  markClassName?: string
  onClick?: () => void
}

export function Logo({ className, markClassName, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="KrishiHaat — Home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        className
      )}
    >
      <LogoMark
        className={cn(
          "transition-transform duration-300 group-hover:-rotate-6",
          markClassName
        )}
      />
      <span className="font-heading text-[1.4rem] leading-none font-semibold tracking-[-0.02em] text-foreground">
        Krishi<span className="text-primary">Haat</span>
      </span>
    </Link>
  )
}
