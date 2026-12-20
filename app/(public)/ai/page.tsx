"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircle, ArrowRight, Bot, Leaf, Sparkles, UserRound } from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { apiFetch, getApiErrorMessage } from "@/lib/api"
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

type ChatResponse = { success: boolean; data: { answer: string; batchCount: number } }

export default function AiAssistantPage() {
  const [messages, setMessages] = React.useState<Message[]>(INITIAL_MESSAGES)
  const [input, setInput] = React.useState("")
  const [thinking, setThinking] = React.useState(false)
  const [error, setError] = React.useState("")
  const endRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages])

  async function send(prompt: string) {
    const value = prompt.trim()
    if (!value || thinking) return
    setError("")
    setMessages((prev) => [
      ...prev.filter((message) => message.id !== -1),
      { id: Date.now(), role: "user", content: value },
    ])
    setInput("")
    setThinking(true)

    try {
      const res = await apiFetch<ChatResponse>("/api/v1/ai/chat", {
        method: "POST",
        json: { message: value },
      })
      setMessages((prev) => [
        ...prev.filter((message) => message.id !== -1),
        { id: Date.now() + 1, role: "assistant", content: res.data.answer },
      ])
    } catch (cause) {
      setError(getApiErrorMessage(cause, "The assistant is unavailable right now."))
    } finally {
      setThinking(false)
    }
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
