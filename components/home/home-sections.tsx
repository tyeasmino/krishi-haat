"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  ClipboardCheck,
  Leaf,
  Loader2,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react"

import { BatchCard } from "@/components/shared/batch-card"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api"
import { toHarvestBatches } from "@/lib/batches"
import { CROP_CATEGORIES, type HarvestBatch } from "@/lib/krishi"
import type { Batch } from "@/lib/types"

const HOW_STEPS = [
  {
    icon: Leaf,
    title: "Choose a Harvest",
    description: "Browse open batches from verified farmer groups across Bangladesh.",
  },
  {
    icon: ClipboardCheck,
    title: "Pre-order in kg",
    description: "Pick the exact kilos you need, check the harvest date and delivery charge.",
  },
  {
    icon: Banknote,
    title: "Pay Securely",
    description: "Pay online with SSLCommerz. Available kilos drop only after payment is validated.",
  },
  {
    icon: Truck,
    title: "Get It After Harvest",
    description: "Your batch is dispatched and delivered fresh, with status updates along the way.",
  },
]

const TRUST_POINTS = [
  { icon: BadgeCheck, title: "Verified operators", text: "Every farmer group is admin-verified before posting a batch." },
  { icon: ShieldCheck, title: "Traceable source", text: "Know the farm, district and harvest date behind every kilo." },
  { icon: PackageCheck, title: "Harvest to order", text: "Nothing sits in a warehouse. Produce moves after your booking." },
]

const TESTIMONIALS = [
  {
    name: "Tahmina Islam",
    role: "Buyer, Dhaka",
    quote:
      "I pre-ordered Himsagar mangoes two weeks before harvest. The taste was exactly like my village home — and I knew which farm it came from.",
  },
  {
    name: "Abdul Karim",
    role: "Operator, Rajshahi",
    quote:
      "Pre-orders let us plan picking and packing with confidence. We get a fair price and the buyer gets fresh produce without middlemen.",
  },
  {
    name: "Rashed Ahmed",
    role: "Buyer, Chattogram",
    quote:
      "The batch updates were clear from payment to delivery. SSLCommerz payment felt safe and the delivery was on the promised date.",
  },
]

export function OpenHarvests() {
  const [batches, setBatches] = React.useState<HarvestBatch[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)

    apiFetch<{ data?: Batch[] }>("/api/v1/batches")
      .then((res) => {
        if (!cancelled) setBatches(toHarvestBatches(res.data ?? []))
      })
      .catch(() => {
        if (!cancelled) setBatches([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const openBatches = batches
    .filter((b) => b.status === "open" && b.availableKg > 0)
    .slice(0, 6)

  return (
    <section className="bg-muted/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Open pre-orders"
            title="Harvests you can reserve right now"
            description="Each batch is posted by a verified farmer group. Book your kilos before harvest."
          />
          <Link
            href="/batches"
            className={buttonVariants({ variant: "outline", className: "w-fit rounded-lg" })}
          >
            View all batches
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : openBatches.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {openBatches.map((batch, index) => (
              <motion.div
                key={batch.id}
                initial={{ opacity: 1, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="h-full"
              >
                <BatchCard batch={batch} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-card px-6 text-center">
            <span className="text-4xl" aria-hidden="true">🧺</span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              Harvests are on the way
            </h3>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
              Verified operators have not published an open batch yet. Check back
              soon or browse all batches for updates.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="Four simple steps from farm to your home"
          description="KrishiHaat keeps the chain short and transparent, so farmers get paid fairly and buyers get real freshness."
          align="center"
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map((step, index) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 1, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-[0_10px_30px_-24px_var(--shadow-color)]"
              >
                <span className="absolute top-4 right-5 font-heading text-4xl font-semibold text-muted/60">
                  0{index + 1}
                </span>
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-heading text-xl font-semibold tracking-tight text-card-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function CropsInSeason() {
  return (
    <section className="bg-muted/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_28px_70px_-34px_var(--shadow-color)]">
              <Image
                src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?q=80&w=1400&auto=format&fit=crop"
                alt="Fresh seasonal harvest arranged at a farm"
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
              <div className="absolute bottom-5 left-5 rounded-xl border border-white/20 bg-black/35 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-md">
                Season calendar · updated every harvest
              </div>
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Crops in season"
              title="What growers are harvesting now"
              description="From mango orchards in Rajshahi to honey collectors in the Sundarbans, every category has a story and a source."
            />
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {CROP_CATEGORIES.map((crop) => (
                <div
                  key={crop.name}
                  className="flex items-start gap-3 rounded-xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/30"
                >
                  <span className="text-2xl" aria-hidden="true">{crop.icon}</span>
                  <div>
                    <p className="font-semibold text-card-foreground">{crop.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{crop.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function WhyChooseUs() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            eyebrow="Why KrishiHaat"
            title="A fairer way to buy fresh produce"
            description="We remove the guesswork from fresh food. Every kilo has a farm, a farmer group, a harvest date and a secure payment trail."
          />
          <div className="space-y-4">
            {TRUST_POINTS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-[0_10px_30px_-26px_var(--shadow-color)]"
              >
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold text-card-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Testimonials() {
  return (
    <section className="bg-muted/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Community voices"
          title="Trusted by buyers and growers"
          align="center"
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, index) => (
            <motion.figure
              key={item.name}
              initial={{ opacity: 1, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-[0_10px_30px_-24px_var(--shadow-color)]"
            >
              <div className="flex gap-1 text-harvest" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-7 text-card-foreground">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-5 border-t border-border/70 pt-4">
                <p className="font-semibold text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.role}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-primary px-6 py-14 text-center shadow-[0_30px_80px_-40px_var(--shadow-color)] sm:px-12 lg:py-20">
          <div aria-hidden="true" className="bg-hero-mesh absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-2xl">
            <Sparkles className="mx-auto size-8 text-primary-foreground/80" aria-hidden="true" />
            <h2 className="mt-5 font-heading text-3xl leading-tight font-semibold tracking-tight text-balance text-primary-foreground sm:text-4xl">
              Ready to taste the season at its best?
            </h2>
            <p className="mt-4 text-base leading-7 text-primary-foreground/80">
              Reserve your harvest in kilos today. If you grow, join as an operator and sell directly to buyers.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/batches"
                className={buttonVariants({
                  variant: "secondary",
                  size: "xl",
                  className: "rounded-lg",
                })}
              >
                Browse Harvests
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "outline",
                  size: "xl",
                  className: "rounded-lg border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
                })}
              >
                Sell Your Harvest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HarvestMetaRow({ batch }: { batch: HarvestBatch }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="size-4 text-success" aria-hidden="true" />
        Harvest {batch.harvestDateLabel}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <BadgeCheck className="size-4 text-success" aria-hidden="true" />
        {batch.farmName}
      </span>
    </div>
  )
}
