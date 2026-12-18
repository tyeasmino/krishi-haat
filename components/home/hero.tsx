"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion, type Variants } from "motion/react"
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

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
}

const visual: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.18 },
  },
}

export function Hero() {
  const reduceMotion = useReducedMotion()
  const soldPercent = Math.round(
    ((FEATURED_BATCH.totalKg - FEATURED_BATCH.availableKg) /
      FEATURED_BATCH.totalKg) *
      100
  )

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-background"
    >
      {/* Ambient glow — decorative only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          className="absolute -top-24 -left-24 size-[28rem] rounded-full bg-success/10 blur-3xl"
          animate={reduceMotion ? undefined : { x: [0, 18, 0], y: [0, 12, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-1/3 -right-20 size-[22rem] rounded-full bg-harvest/15 blur-3xl"
          animate={reduceMotion ? undefined : { x: [0, -14, 0], y: [0, -16, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-12 sm:px-6 sm:pt-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch lg:gap-10 lg:px-8 lg:pt-10 lg:pb-14">
        {/* Copy */}
        <motion.div
          variants={container}
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          className="mx-auto w-full max-w-2xl lg:mx-0"
        >
          <motion.div variants={item}>
            <span className="inline-flex items-center gap-2 rounded-full border border-success/25 bg-success/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-success shadow-[0_0_0_1px_rgba(47,122,79,0.04)]">
              <span className="relative flex size-2">
                <span
                  aria-hidden="true"
                  className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none"
                />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              Pre-orders open for this season
            </span>
          </motion.div>

          <motion.p
            variants={item}
            className="mt-5 text-sm font-semibold tracking-[0.18em] text-muted-foreground uppercase"
          >
            Farm-to-home harvest pre-order
          </motion.p>

          <motion.h1
            id="hero-heading"
            variants={item}
            className="mt-3 max-w-xl font-heading text-[2.4rem] leading-[1.06] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-5xl lg:text-[3.5rem]"
          >
            Fresh harvest,{" "}
            <span className="relative inline-block text-primary">
              straight from the farmer.
              <motion.span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[0.35em] w-full rounded-full bg-primary/12"
                initial={reduceMotion ? false : { scaleX: 0, originX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.7 }}
              />
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-[1.0625rem]"
          >
            Reserve mangoes, lychees, honey and more in kilos before they are
            picked. Pay securely with SSLCommerz and get traceable produce
            delivered after harvest.
          </motion.p>

          <motion.div
            variants={item}
            className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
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
          </motion.div>

          <motion.ul
            variants={item}
            className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground"
          >
            {TRUST_POINTS.map(({ icon: Icon, label }, i) => (
              <motion.li
                key={label}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                  delay: reduceMotion ? 0 : 0.55 + i * 0.08,
                }}
                className="inline-flex items-center gap-2.5"
              >
                <span className="grid size-7 place-items-center rounded-full bg-success/10 ring-1 ring-success/15">
                  <Icon className="size-3.5 shrink-0 text-success" aria-hidden="true" />
                </span>
                <span>{label}</span>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div
            variants={item}
            className="mt-7 grid grid-cols-3 gap-6 border-t border-border/70 pt-6"
          >
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                  delay: reduceMotion ? 0 : 0.75 + i * 0.1,
                }}
              >
                <p className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Visual */}
        <motion.div
          variants={visual}
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          className="relative mx-auto h-full w-full max-w-[38rem] lg:mx-0 lg:max-w-none"
        >
          {/* soft offset panel for depth */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-3 -bottom-3 top-10 -z-10 rounded-[2rem] bg-primary/[0.06] blur-[2px]"
          />

          <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_28px_70px_-30px_var(--shadow-color)] ring-1 ring-black/5 dark:ring-white/5">
            <div className="relative min-h-[17rem] flex-1 aspect-[4/5] sm:aspect-[5/4] sm:min-h-[20rem] lg:aspect-auto lg:min-h-0">
              <motion.div
                className="absolute inset-0"
                initial={reduceMotion ? false : { scale: 1.06 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Image
                  src={HERO_IMAGE}
                  alt="Fresh mango harvest ready for pre-order"
                  fill
                  priority
                  sizes="(min-width: 1024px) 44vw, (min-width: 640px) 90vw, 100vw"
                  className="object-cover transition-transform duration-[1.8s] ease-out will-change-transform group-hover:scale-[1.03]"
                />
              </motion.div>

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-transparent"
              />

              <motion.div
                className="absolute top-4 left-4"
                initial={reduceMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.45 }}
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
                  <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_0_3px_rgba(110,231,183,0.25)]" aria-hidden="true" />
                  Verified harvest batch
                </span>
              </motion.div>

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
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-success to-success/75"
                    initial={reduceMotion ? false : { width: 0 }}
                    animate={{ width: `${soldPercent}%` }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.55 }}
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
