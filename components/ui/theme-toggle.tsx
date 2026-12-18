"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()

  const label = "Toggle color theme"

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-card/80 text-foreground transition-colors outline-none hover:border-primary/35 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/60",
        className
      )}
    >
      {/* Icon visibility is driven by the `.dark` class on <html> (see globals.css),
          so there is no hydration mismatch and no extra client state. */}
      <Sun aria-hidden="true" className="theme-icon-sun absolute size-[18px]" />
      <Moon aria-hidden="true" className="theme-icon-moon absolute size-[18px]" />
      <span className="sr-only">{label}</span>
    </button>
  )
}
