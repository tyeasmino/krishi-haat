"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Lock,
  MapPin,
  Sprout,
} from "lucide-react"

import { FarmerMotion } from "@/components/shared/farmer-motion"
import { buttonVariants } from "@/components/ui/button"

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?q=80&w=1400&auto=format&fit=crop&crop=entropy"

const TRUST_POINTS = [
  { icon: BadgeCheck, label: "Verified farmer groups" },
  { icon: Lock, label: "Secure SSLCommerz payment" },
  { icon: CalendarDays, label: "Harvested to order" },
] as const

const STATS = [
  { value: "8+", label: "Crop categories" },
  { value: "64", label: "Districts" },
  { value: "100%", label: "Traceable source" },
] as const

const FEATURED_BATCH = {
  crop: "Himsagar Mango",
  title: "Rajshahi Himsagar, early harvest",
  farm: "Barind Mango Growers",
  district: "Rajshahi",
  harvestDate: "10 Jun 2026",
  price: 120,
  availableKg: 1640,
  totalKg: 2000,
}

export function Hero() {
  const soldPercent = Math.round(
    ((FEATURED_BATCH.totalKg - FEATURED_BATCH.availableKg) /
      FEATURED_BATCH.totalKg) *
      100
  )

  return (
    <section aria-labelledby="hero-heading" className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-12 sm:px-6 sm:pt-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch lg:gap-10 lg:px-8 lg:pt-10 lg:pb-14">
        {/* Copy */}
        <motion.div
          initial={{ opacity: 1, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mx-auto w-full max-w-2xl lg:mx-0"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-success/25 bg-success/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-success">
              <span className="relative flex size-2">
                <span
                  aria-hidden="true"
                  className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none"
                />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              Pre-orders open for this season
            </span>
          </div>

          <p className="mt-5 text-sm font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Farm-to-home harvest pre-order
          </p>

          <h1
            id="hero-heading"
            className="mt-3 max-w-xl font-heading text-[2.4rem] leading-[1.06] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-5xl lg:text-[3.5rem]"
          >
            Fresh harvest,{" "}
            <span className="text-primary">straight from the farmer.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-[1.0625rem]">
            Reserve mangoes, lychees, honey and more in kilos before they are
            picked. Pay securely with SSLCommerz and get traceable produce
            delivered after harvest.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/batches"
              className={buttonVariants({
                size: "xl",
                className:
                  "h-12 rounded-lg px-7 font-semibold shadow-[0_14px_30px_-16px_var(--shadow-color)]",
              })}
            >
              Browse Harvests
              <ArrowRight
                aria-hidden="true"
                className="transition-transform duration-200 group-hover/button:translate-x-1"
              />
            </Link>
            <Link
              href="/register"
              className={buttonVariants({
                variant: "outline",
                size: "xl",
                className: "h-12 rounded-lg px-7",
              })}
            >
              <Sprout aria-hidden="true" className="text-success" />
              Sell Your Harvest
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2.5">
                <Icon
                  className="size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>{label}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 grid grid-cols-3 gap-6 border-t border-border/70 pt-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Visual */}
        <motion.div
          initial={{ opacity: 1, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.12 }}
          className="relative mx-auto h-full w-full max-w-[38rem] lg:mx-0 lg:max-w-none"
        >
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_28px_70px_-30px_var(--shadow-color)]">
            <div className="relative min-h-[17rem] flex-1 aspect-[4/5] sm:aspect-[5/4] sm:min-h-[20rem] lg:aspect-auto lg:min-h-0">
              <Image
                src={HERO_IMAGE}
                alt="Fresh mango harvest ready for pre-order"
                fill
                priority
                sizes="(min-width: 1024px) 44vw, (min-width: 640px) 90vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent"
              />
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
                  Verified harvest batch
                </span>
              </div>

              <FarmerMotion
                className="absolute right-3 bottom-4 z-10 w-[13.5rem] max-w-[70%] sm:right-5 sm:bottom-5 sm:w-60"
                name="Barind Growers"
                detail="Verified farmer group"
              />
            </div>

            {/* Featured batch card */}
            <div className="border-t border-border/70 bg-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Featured batch
                  </p>
                  <h2 className="mt-2 font-heading text-2xl leading-tight font-semibold tracking-tight text-card-foreground">
                    {FEATURED_BATCH.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {FEATURED_BATCH.farm}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-heading text-3xl font-semibold tracking-tight text-card-foreground">
                    ৳{FEATURED_BATCH.price}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    per kg
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin
                    className="size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  {FEATURED_BATCH.district}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays
                    className="size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  Harvest {FEATURED_BATCH.harvestDate}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="font-medium text-card-foreground">
                    {FEATURED_BATCH.availableKg.toLocaleString()} kg available
                  </span>
                  <span className="text-muted-foreground">
                    {soldPercent}% pre-ordered
                  </span>
                </div>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label="Batch pre-order progress"
                  aria-valuenow={soldPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-success"
                    style={{ width: `${soldPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
