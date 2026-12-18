import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  HeartHandshake,
  Leaf,
  MapPin,
  ShieldCheck,
  Sprout,
  Target,
  Truck,
} from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"

const VALUES = [
  {
    icon: HeartHandshake,
    title: "Fair pay for growers",
    text: "Pre-orders mean farmers know demand before picking and get paid directly after harvest.",
  },
  {
    icon: ShieldCheck,
    title: "Trust you can trace",
    text: "Every batch has a verified operator, a farm name, a district and a clear harvest date.",
  },
  {
    icon: Leaf,
    title: "Less waste",
    text: "Harvest is planned against real demand, so less produce is left unsold or spoiled.",
  },
]

const TEAM = [
  { name: "KrishiHaat Operations", role: "Platform & farmer onboarding", initials: "KH" },
  { name: "Verification Desk", role: "Operator review & support", initials: "VD" },
  { name: "Harvest Care Team", role: "Dispatch & delivery coordination", initials: "HC" },
]

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-border/70 bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="About KrishiHaat"
            title="Shortening the distance between field and home"
            description="Bangladesh grows extraordinary produce. Too often, it travels through three or four middlemen before reaching a city buyer — the farmer earns less and the buyer pays more. KrishiHaat was built to change that."
          />
          <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_28px_70px_-34px_var(--shadow-color)]">
              <Image
                src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1400&auto=format&fit=crop"
                alt="Farmer inspecting crops in a green field"
                fill
                priority
                sizes="(min-width: 1024px) 48vw, 90vw"
                className="object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
            </div>
            <div className="space-y-5 text-base leading-8 text-muted-foreground">
              <p>
                We let verified farmer groups post an upcoming harvest as a batch:
                crop, district, expected date, kilos available and a fair price. City
                buyers pre-order the kilos they want and pay securely online. When the
                crop is picked, the batch moves from open to dispatched to delivered.
              </p>
              <p>
                If nature interrupts a harvest, the operator cancels the batch and
                every paid order becomes refund pending. The rules are simple, the
                records are clear, and both sides know where they stand.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/batches" className={buttonVariants({ className: "rounded-lg" })}>
                  Explore harvests
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({ variant: "outline", className: "rounded-lg" })}
                >
                  <Sprout aria-hidden="true" />
                  Join as an operator
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our mission"
            title="A transparent harvest economy"
            description="We believe fresh food should be traceable, fairly priced and easy to buy — without a chain of anonymous middlemen."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-border/70 bg-card p-7 shadow-[0_10px_30px_-24px_var(--shadow-color)]"
              >
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-heading text-xl font-semibold text-card-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/40 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="How it works"
            title="Built around one simple harvest cycle"
          />
          <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: BadgeCheck, title: "Operator verification", text: "Admin verifies each farmer group before it can post." },
              { icon: Sprout, title: "Batch goes live", text: "Crop, kilos, price, harvest date and delivery charge are published." },
              { icon: Banknote, title: "Buyers pre-order", text: "SSLCommerz validates payment; available kilos go down." },
              { icon: Truck, title: "Harvest & delivery", text: "Dispatched after picking, delivered with order status updates." },
            ].map((step, index) => {
              const Icon = step.icon
              return (
                <li
                  key={step.title}
                  className="relative rounded-2xl border border-border/70 bg-card p-6"
                >
                  <span className="font-heading text-4xl font-semibold text-muted/60">
                    0{index + 1}
                  </span>
                  <Icon className="mt-4 size-6 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-semibold text-card-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Our people"
                title="The team behind the harvest"
                description="A small, focused team connecting rural growers with households in the city."
              />
              <div className="mt-8 space-y-4">
                <p className="flex items-start gap-3 text-sm leading-7 text-muted-foreground">
                  <MapPin className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                  Based in Dhaka, working with grower groups in Rajshahi, Dinajpur,
                  Sylhet, Satkhira and beyond.
                </p>
                <p className="flex items-start gap-3 text-sm leading-7 text-muted-foreground">
                  <Target className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                  Building the most trusted harvest pre-order platform in Bangladesh.
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {TEAM.map((member) => (
                <div
                  key={member.name}
                  className="rounded-2xl border border-border/70 bg-card p-5 text-center"
                >
                  <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 font-heading text-lg font-semibold text-primary">
                    {member.initials}
                  </span>
                  <h3 className="mt-4 font-semibold text-card-foreground">{member.name}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{member.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
