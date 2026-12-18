"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Bot, Leaf, Sparkles, UserRound } from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BATCHES } from "@/lib/krishi"
import { cn } from "@/lib/utils"

const SUGGESTIONS = [
  "Which mango batches are still open?",
  "How does pre-order payment work?",
  "Which crops are available in Sylhet?",
]

type Message = { id: number; role: "user" | "assistant"; content: string }

const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: "assistant",
    content:
      "Hello! I'm the KrishiHaat harvest assistant. Ask me about open batches, crop seasons, pre-orders, payments or delivery. I can help you find the right harvest.",
  },
]

function buildReply(prompt: string): string {
  const text = prompt.toLowerCase()

  if (text.includes("mango")) {
    const mangoes = BATCHES.filter((b) => b.cropName.toLowerCase().includes("mango") && b.availableKg > 0)
    return mangoes.length
      ? `Right now ${mangoes.length} mango batch(es) are open: ${mangoes
          .map((b) => `${b.title} in ${b.district} (৳${b.pricePerKg}/kg, ${b.availableKg} kg left)`)
          .join("; ")}. Open a batch to book your kilos.`
      : "No mango batches are open right now. Check the Harvest Batches page for the latest updates."
  }

  if (text.includes("payment") || text.includes("pay") || text.includes("secure")) {
    return "Pre-orders are paid through SSLCommerz. Your quantity is reserved only after payment is validated; available kilos go down at that point. If a harvest is cancelled by the operator, paid orders become refund pending."
  }

  if (text.includes("sylhet")) {
    const batches = BATCHES.filter((b) => b.district === "Sylhet" && b.availableKg > 0)
    return batches.length
      ? `In Sylhet you can currently pre-order: ${batches
          .map((b) => `${b.cropName} from ${b.farmName} (${b.availableKg} kg left)`)
          .join("; ")}.`
      : "There are no open batches from Sylhet at the moment."
  }

  if (text.includes("deliver") || text.includes("dispatch")) {
    return "Once harvest day passes, the operator marks the batch dispatched and then delivered. Every confirmed order follows the batch status, so you can track it in your User Dashboard."
  }

  if (text.includes("operator") || text.includes("sell") || text.includes("farmer")) {
    return "Farmer groups register as Operators. An admin verifies the account, then the operator can post harvest batches with crop, district, harvest date, price per kg, minimum order and delivery charge."
  }

  return "I can help with open batches, prices, harvest dates, payments, delivery and operator verification. Try asking about a specific crop or district — or browse all open harvests from the button below."
}

export default function AiAssistantPage() {
  const [messages, setMessages] = React.useState<Message[]>(INITIAL_MESSAGES)
  const [input, setInput] = React.useState("")
  const [thinking, setThinking] = React.useState(false)
  const endRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages])

  function send(prompt: string) {
    const value = prompt.trim()
    if (!value || thinking) return
    setMessages((prev) => [...prev, { id: Date.now(), role: "user", content: value }])
    setInput("")
    setThinking(true)
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", content: buildReply(value) },
      ])
      setThinking(false)
    }, 450)
  }

  return (
    <div className="bg-muted/30">
      <div className="border-b border-border/70 bg-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="AI Assistant"
            title="Ask KrishiHaat about your harvest"
            description="Get quick help about open batches, crop seasons, pre-orders, secure payments and delivery."
          />
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_70px_-34px_var(--shadow-color)]">
          <div className="flex items-center gap-3 border-b border-border/70 bg-card px-5 py-4">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-card-foreground">Harvest Assistant</p>
              <p className="text-xs text-muted-foreground">Answers from current KrishiHaat batches</p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              Online
            </span>
          </div>

          <div className="flex h-[26rem] flex-col gap-4 overflow-y-auto bg-background/40 p-5">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex max-w-[85%] gap-3",
                  message.role === "user" ? "ml-auto flex-row-reverse" : ""
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full",
                    message.role === "assistant"
                      ? "bg-primary/10 text-primary"
                      : "bg-secondary text-secondary-foreground"
                  )}
                >
                  {message.role === "assistant" ? (
                    <Sparkles className="size-4" aria-hidden="true" />
                  ) : (
                    <UserRound className="size-4" aria-hidden="true" />
                  )}
                </span>
                <div
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm leading-7",
                    message.role === "assistant"
                      ? "rounded-tl-sm border border-border/70 bg-card text-card-foreground"
                      : "rounded-tr-sm bg-primary text-primary-foreground"
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Bot className="size-4" aria-hidden="true" />
                Thinking…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border/70 bg-card p-4">
            <div className="mb-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border border-border/70 bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
                >
                  {s}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about harvests, payments, delivery…"
                aria-label="Message"
                className="h-11 flex-1"
              />
              <button
                type="submit"
                disabled={!input.trim() || thinking}
                className={buttonVariants({ className: "rounded-lg px-5" })}
              >
                Ask
              </button>
            </form>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-5 sm:flex-row">
          <p className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground">
            <Leaf className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            Ready to reserve a harvest yourself? Browse open batches from verified farmer groups.
          </p>
          <Link href="/batches" className={buttonVariants({ variant: "outline", className: "w-fit shrink-0 rounded-lg" })}>
            Browse Harvests
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
