import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CalendarDays, MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { formatBdt, formatKg, soldPercent, type HarvestBatch } from "@/lib/krishi"
import { cn } from "@/lib/utils"

export function BatchCard({ batch, className }: { batch: HarvestBatch; className?: string }) {
  const sold = soldPercent(batch)
  const soldOut = batch.availableKg <= 0

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_10px_30px_-20px_var(--shadow-color)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_var(--shadow-color)]",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={batch.image}
          alt={batch.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className="h-auto border-white/20 bg-black/35 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
            {batch.category}
          </Badge>
          {soldOut && (
            <Badge className="h-auto bg-danger px-2.5 py-1 text-[11px] font-semibold text-danger-foreground">
              Sold Out
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              {batch.cropName}
            </p>
            <h3 className="mt-1.5 font-heading text-xl leading-snug font-semibold tracking-tight text-card-foreground">
              {batch.title}
            </h3>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-heading text-2xl font-semibold tracking-tight text-card-foreground">
              {formatBdt(batch.pricePerKg)}
            </p>
            <p className="text-[11px] font-medium text-muted-foreground">per kg</p>
          </div>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">{batch.farmName}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            {batch.district}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            {batch.harvestDateLabel}
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="font-medium text-card-foreground">
              {formatKg(batch.availableKg)} available
            </span>
            <span className="text-muted-foreground">{sold}% pre-ordered</span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Pre-order progress"
            aria-valuenow={sold}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={cn("h-full rounded-full", soldOut ? "bg-muted-foreground/40" : "bg-success")}
              style={{ width: `${sold}%` }}
            />
          </div>
        </div>

        <div className="mt-5 pt-1">
          <Link
            href={`/batches/${batch.id}`}
            className={buttonVariants({
              variant: soldOut ? "outline" : "default",
              className: "w-full rounded-lg",
            })}
          >
            {soldOut ? "View Details" : "View Details"}
            <ArrowRight aria-hidden="true" className="transition-transform group-hover/button:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  )
}
