"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Leaf,
  Loader2,
  RotateCcw,
  Sparkles,
  UserRound,
} from "lucide-react"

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
type ChatTurn = { role: "user" | "assistant"; content: string }

const ROUTE_LABELS: Record<string, string> = {
  "/batches": "Browse open harvests",
  "/ai": "AI Assistant",
  "/about": "About KrishiHaat",
  "/login": "Log in",
  "/register": "Register",
}

const LINK_CLASS =
  "font-semibold text-primary underline decoration-primary/40 underline-offset-2 transition-opacity hover:opacity-80"

function renderBold(text: string, prefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  const bold = /\*\*([^*]+)\*\*/g
  let last = 0
  let match: RegExpExecArray | null
  let i = 0

  while ((match = bold.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    nodes.push(
      <strong key={`${prefix}-b-${i++}`} className="font-semibold">
        {match[1]}
      </strong>,
    )
    last = bold.lastIndex
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

// Render markdown links, bold text and bare internal routes as real Next.js links
// so buyers never have to copy/paste a raw path like /batches.
function renderMessageContent(text: string): React.ReactNode {
  const nodes: React.ReactNode[] = []
  const token =
    /\[([^\]]+)\]\((\/[^)\s]+)\)|\*\*([^*]+)\*\*|(^|[\s(])(\/(?:batches|ai|about|login|register))(?=$|[\s.,!?;:)\]])/gm
  let last = 0
  let match: RegExpExecArray | null
  let i = 0

  while ((match = token.exec(text)) !== null) {
    if (match.index > last) nodes.push(...renderBold(text.slice(last, match.index), `p-${i}`))
    const key = `m-${i++}`

    if (match[1] && match[2]) {
      const href = match[2]
      if (href.startsWith("/") && !href.startsWith("//")) {
        nodes.push(
          <Link key={key} href={href} className={LINK_CLASS}>
            {match[1]}
          </Link>,
        )
      } else {
        nodes.push(match[1])
      }
    } else if (match[3]) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {match[3]}
        </strong>,
      )
    } else if (match[5]) {
      if (match[4]) nodes.push(match[4])
      nodes.push(
        <Link key={key} href={match[5]} className={LINK_CLASS}>
          {ROUTE_LABELS[match[5]] ?? match[5]}
        </Link>,
      )
    }
    last = token.lastIndex
  }

  if (last < text.length) nodes.push(...renderBold(text.slice(last), `p-${i}`))
  return nodes
}

export default function AiAssistantPage() {
  const [messages, setMessages] = React.useState<Message[]>(INITIAL_MESSAGES)
  const [input, setInput] = React.useState("")
  const [thinking, setThinking] = React.useState(false)
  const [error, setError] = React.useState("")
  const [lastPrompt, setLastPrompt] = React.useState("")
  const nextId = React.useRef(2)
  const endRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages, thinking, error])

  function resetChat() {
    setMessages(INITIAL_MESSAGES)
    setError("")
    setLastPrompt("")
    setInput("")
    nextId.current = 2
  }

  async function send(prompt: string, retry = false) {
    const value = prompt.trim()
    if (!value || thinking) return
    setError("")
    setInput("")
    setLastPrompt(value)

    setMessages((prev) => {
      const base = retry && prev.at(-1)?.role === "user" ? prev.slice(0, -1) : prev
      return [...base, { id: nextId.current++, role: "user", content: value }]
    })

    const historyBase =
      retry && messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages
    const history: ChatTurn[] = historyBase
      .filter((message) => message.id !== INITIAL_MESSAGES[0].id)
      .slice(-10)
      .map((message) => ({ role: message.role, content: message.content }))

    setThinking(true)
    try {
      const res = await apiFetch<ChatResponse>("/api/v1/ai/chat", {
        method: "POST",
        json: { message: value, history },
      })
      const answer = res?.data?.answer?.trim()
      if (!answer) throw new Error("The assistant returned an empty reply. Please try again.")

      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "assistant", content: answer },
      ])
    } catch (cause) {
      setError(getApiErrorMessage(cause, "The assistant is unavailable right now. Please try again."))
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
            {messages.length > INITIAL_MESSAGES.length && (
              <button
                type="button"
                onClick={resetChat}
                disabled={thinking}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary disabled:opacity-50"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                New chat
              </button>
            )}
          </div>

          <div
            className="flex h-[28rem] flex-col gap-4 overflow-y-auto bg-background/40 p-5"
            role="log"
            aria-live="polite"
          >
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
                    "rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-wrap",
                    message.role === "assistant"
                      ? "rounded-tl-sm border border-border/70 bg-card text-card-foreground"
                      : "rounded-tr-sm bg-primary text-primary-foreground"
                  )}
                >
                  {message.role === "assistant"
                    ? renderMessageContent(message.content)
                    : message.content}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Thinking…
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <span className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {error}
                </span>
                {lastPrompt && (
                  <button
                    type="button"
                    onClick={() => send(lastPrompt, true)}
                    disabled={thinking}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-2.5 py-1 text-xs font-medium transition-colors hover:bg-destructive/10 disabled:opacity-50"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Try again
                  </button>
                )}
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
                  disabled={thinking}
                  className="rounded-full border border-border/70 bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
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
                {thinking ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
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
