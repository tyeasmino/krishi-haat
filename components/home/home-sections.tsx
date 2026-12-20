"use client"

import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Leaf,
  Loader2,
  PackageCheck,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import Image from "next/image"
import Link from "next/link"
import * as React from "react"

import { BatchCard } from "@/components/shared/batch-card"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api"
import { toHarvestBatches } from "@/lib/batches"
import { CROP_CATEGORIES, type HarvestBatch } from "@/lib/krishi"
import type { Batch } from "@/lib/types"
import { cn } from "@/lib/utils"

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
    rating: 5,
    quote:
      "I pre-ordered Himsagar mangoes two weeks before harvest. The taste was exactly like my village home — and I knew which farm it came from.",
  },
  {
    name: "Abdul Karim",
    role: "Operator, Rajshahi",
    rating: 5,
    quote:
      "Pre-orders let us plan picking and packing with confidence. We get a fair price and the buyer gets fresh produce without middlemen.",
  },
  {
    name: "Rashed Ahmed",
    role: "Buyer, Chattogram",
    rating: 5,
    quote:
      "The batch updates were clear from payment to delivery. SSLCommerz payment felt safe and the delivery was on the promised date.",
  },
  {
    name: "Nasrin Akter",
    role: "Buyer, Sylhet",
    rating: 5,
    quote:
      "The harvest date and the farm name were right there on the page. I could plan a family meal around a mango batch instead of guessing at the market.",
  },
  {
    name: "Mizanur Rahman",
    role: "Operator, Naogaon",
    rating: 4,
    quote:
      "Earlier we sold to middlemen at whatever price they offered. With pre-orders we know the quantity before we pick, so much less produce goes to waste.",
  },
  {
    name: "Farhana Yeasmin",
    role: "Buyer, Khulna",
    rating: 5,
    quote:
      "The five kilo minimum was perfect for our small office. The delivery charge was shown before I paid — no surprise at the door.",
  },
  {
    name: "Jahangir Alam",
    role: "Operator, Cumilla",
    rating: 5,
    quote:
      "Verification took a day, but it is worth it. Buyers trust the batch because the admin badge is real and the status updates are honest.",
  },
  {
    name: "Sumaiya Kabir",
    role: "Buyer, Rajshahi",
    rating: 4,
    quote:
      "I ordered rice from a farmer group I could actually trace. The status changed from dispatched to delivered and the packet arrived the next morning.",
  },
  {
    name: "Delwar Hossain",
    role: "Buyer, Barishal",
    rating: 5,
    quote:
      "Payment confirmation was quick and the available kilos updated instantly. That transparency made me comfortable ordering a second batch.",
  },
  {
    name: "Asia Begum",
    role: "Operator, Dinajpur",
    rating: 5,
    quote:
      "Our group grows honey and dairy alongside fruit. Getting the same careful batch listing helps us get a fair price and gives buyers a traceable product.",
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
  const [active, setActive] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const total = TESTIMONIALS.length
  const item = TESTIMONIALS[active]

  React.useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % total)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [paused, total])

  function move(direction: number) {
    setActive((current) => (current + direction + total) % total)
  }

  return (
    <section className="bg-muted/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Community voices"
            title="Trusted by buyers and growers"
            description="Real stories from the people growing, buying and sharing the harvest."
          />
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous story"
              className="inline-flex size-11 items-center justify-center rounded-full border border-border-strong bg-card text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next story"
              className="inline-flex size-11 items-center justify-center rounded-full border border-border-strong bg-card text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          className="relative mt-10 overflow-hidden rounded-3xl border border-border/70 bg-card px-6 py-10 shadow-[0_30px_80px_-50px_var(--shadow-color)] sm:px-10 sm:py-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div aria-hidden="true" className="bg-hero-mesh absolute inset-0 opacity-30" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
            <AnimatePresence mode="wait">
              <motion.figure
                key={item.name}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.3 }}
                className="min-w-0"
              >
                <Quote className="size-10 text-primary/25" aria-hidden="true" />
                <div
                  className="mt-5 flex items-center gap-1"
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "size-4",
                        i < item.rating ? "fill-current text-harvest" : "text-border-strong",
                      )}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-muted-foreground">
                    {item.rating}.0
                  </span>
                </div>
                <blockquote className="mt-5 font-heading text-xl leading-relaxed font-medium text-card-foreground text-balance sm:text-2xl">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary">
                    {item.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.role}</p>
                  </div>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="relative mt-9 flex items-center justify-between gap-4 border-t border-border/70 pt-5 text-xs text-muted-foreground">
            <span className="font-mono font-semibold tracking-widest">
              {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <div className="flex flex-1 gap-1.5 sm:max-w-xs">
              {TESTIMONIALS.map((story, index) => (
                <button
                  key={story.name}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Go to story ${index + 1}`}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-all",
                    index === active ? "bg-primary" : "bg-border-strong hover:bg-primary/40",
                  )}
                />
              ))}
            </div>
            <span className="hidden sm:inline">Hover to pause</span>
          </div>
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
