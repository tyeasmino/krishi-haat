"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="system"
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border-border bg-card text-card-foreground shadow-[0_18px_40px_-24px_var(--shadow-color)]",
          description: "text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}
