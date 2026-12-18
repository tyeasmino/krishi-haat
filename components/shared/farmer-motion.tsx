"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { BadgeCheck, Sprout } from "lucide-react"

import { cn } from "@/lib/utils"

export const FARMER_IMAGE =
  "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=600&auto=format&fit=crop"

export function FarmerMotion({
  className,
  name = "Verified farmer",
  detail = "Grown with care",
}: {
  className?: string
  name?: string
  detail?: string
}) {
  return (
    // Entrance is handled by Motion; the inner element owns the continuous float
    // so the two transforms never fight with each other.
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 18, delay: 0.55 }}
      className={cn("pointer-events-none select-none", className)}
    >
      <div className="animate-float-farmer flex items-center gap-3 rounded-2xl border border-white/25 bg-card/90 p-2.5 pr-4 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-black/5 backdrop-blur-xl">
        <div className="relative size-11 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/30">
          <Image
            src={FARMER_IMAGE}
            alt="Farmer in the field"
            fill
            sizes="44px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 text-left">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            {name}
            <BadgeCheck className="size-3.5 text-success" aria-hidden="true" />
          </p>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {detail}
          </p>
        </div>
        <span className="ml-1 grid size-7 shrink-0 place-items-center rounded-lg bg-success/15 text-success ring-1 ring-success/15">
          <Sprout className="size-4" aria-hidden="true" />
        </span>
      </div>
    </motion.div>
  )
}
