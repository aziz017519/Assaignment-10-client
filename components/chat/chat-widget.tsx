"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { CaterProMark } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";

/** A package recommendation returned alongside an assistant reply. */
interface RecommendedPackage {
  id: string;
  name: string;
  price: number;
  priceUnit?: string;
  minGuests?: number | null;
  maxGuests?: number | null;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  packages?: RecommendedPackage[];
}

interface ChatError {
  text: string;
}

const STORAGE_KEY = "caterpro-chat-history";

/** Server limits (see assistant schemas): 2000 chars/message, 20 history items. */
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY = 20;

const SUGGESTIONS = [
  "How do I book a package?",
  "What's in a wedding package?",
  "Can I cancel my booking?",
  "How does payment work?",
];

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadHistory(): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as ChatMessage[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(messages: ChatMessage[]) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(messages.slice(-40)),
    );
  } catch {
    // Storage full or blocked — the conversation still works in memory.
  }
}

/**
 * localStorage-backed conversation kept OUTSIDE React state and exposed with
 * useSyncExternalStore: the server snapshot is empty, the client snapshot has
 * the persisted history, and React reconciles them after hydration — no
 * hydration mismatch and no setState synchronously inside an effect.
 */
const EMPTY_MESSAGES: ChatMessage[] = [];
let storedMessages: ChatMessage[] = [];
let storeLoaded = false;
const storeListeners = new Set<() => void>();

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function getStoreSnapshot(): ChatMessage[] {
  if (!storeLoaded && typeof window !== "undefined") {
    storeLoaded = true;
    storedMessages = loadHistory();
  }
  return storedMessages;
}

function getServerSnapshot(): ChatMessage[] {
  return EMPTY_MESSAGES;
}

/** Replace the conversation, persist it and notify every mounted widget. */
function commitMessages(next: ChatMessage[]) {
  storedMessages = next;
  saveHistory(next);
  storeListeners.forEach((listener) => listener());
}

/**
 * Reads { reply, packages } from the API envelope ({ success, message, data })
 * while tolerating a flat payload.
 */
function parseReply(payload: unknown): {
  reply: string;
  packages: RecommendedPackage[];
} {
  const body = (payload ?? {}) as Record<string, unknown>;
  const data = (
    body.data && typeof body.data === "object" ? body.data : body
  ) as Record<string, unknown>;

  const reply =
    typeof data.reply === "string" && data.reply.trim()
      ? data.reply
      : "I'm sorry — I couldn't generate a reply just now. Try rephrasing your question.";

  const packages = Array.isArray(data.packages)
    ? (data.packages as unknown[])
        .filter(
          (pkg): pkg is Record<string, unknown> =>
            !!pkg && typeof pkg === "object",
        )
        .filter(
          (pkg) =>
            typeof pkg.id === "string" &&
            typeof pkg.name === "string" &&
            pkg.id.length > 0,
        )
        .map((pkg) => ({
          id: pkg.id as string,
          name: pkg.name as string,
          price: Number(pkg.price) || 0,
          priceUnit: typeof pkg.priceUnit === "string" ? pkg.priceUnit : undefined,
          minGuests: typeof pkg.minGuests === "number" ? pkg.minGuests : null,
          maxGuests: typeof pkg.maxGuests === "number" ? pkg.maxGuests : null,
        }))
    : [];

  return { reply, packages };
}

/**
 * Turns an ApiError (or anything else) into copy the customer can act on.
 * Each failure class gets its own message so a dead connection, an expired
 * session, a rate limit, an AI timeout and a server fault never look alike.
 */
function friendlyError(error: unknown): string {
  if (error instanceof ApiError) {
    const { status, message } = error;
    if (status === 0) {
      return "I couldn't reach the server. Check your connection and try again.";
    }
    if (status === 401 || status === 403) {
      return "Please sign in again to keep chatting with the assistant.";
    }
    if (status === 429) {
      // The server distinguishes the local rate limiter ("too many assistant
      // requests") from AI-provider quota ("receiving too many requests").
      return message || "You're sending messages too quickly. Please wait a minute and try again.";
    }
    if (status === 504 || status === 408) {
      return message || "The assistant took too long to reply. Please try again.";
    }
    if (status >= 500) {
      // Keep the server's specific operational copy (e.g. "assistant not
      // configured") unless it's the masked boilerplate for an unexpected fault.
      if (message && message !== "Internal server error") return message;
      return "The assistant hit a server error. Please try again shortly.";
    }
    if (message) return message;
  }
  return "Something went wrong while getting a reply. Please try again.";
}

function guestsLabel(pkg: RecommendedPackage): string | null {
  const min = pkg.minGuests;
  const max = pkg.maxGuests;
  if (min && max) return min === max ? `${min} guests` : `${min}–${max} guests`;
  if (min) return `min ${min} guests`;
  if (max) return `up to ${max} guests`;
  return null;
}

/**
 * Floating CaterPro Assistant: answers questions about packages, booking and
 * payments through POST /api/assistant/chat (server-side AI only — no key or
 * AI SDK ever reaches the browser). History persists in localStorage and is
 * sent as context so follow-up questions make sense; recommended packages
 * come back with each reply as cards linking to the package details page.
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const messages = useSyncExternalStore(
    subscribeStore,
    getStoreSnapshot,
    getServerSnapshot,
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending, error, open]);

  const send = async (text?: string, baseMessages?: ChatMessage[]) => {
    const content = (text ?? input).trim().slice(0, MAX_MESSAGE_CHARS);
    // Guards against duplicate sends (Enter + button + suggestion chips).
    if (!content || sending) return;

    const history = baseMessages ?? messages;
    const userMessage: ChatMessage = {
      id: makeId("u"),
      role: "user",
      content,
    };
    const nextMessages = [...history, userMessage];

    commitMessages(nextMessages);
    setInput("");
    setError(null);
    setSending(true);

    try {
      const payload = await api.post(
        endpoints.assistantChat,
        {
          message: content,
          // Context = the conversation before this message (server caps at 20).
          history: nextMessages
            .slice(0, -1)
            .slice(-MAX_HISTORY)
            .filter((item) => item.content.trim().length > 0)
            .map(({ role, content: body }) => ({ role, content: body })),
        },
        { quiet: true, redirectOn403: false },
      );
      const { reply, packages } = parseReply(payload);
      commitMessages([
        ...getStoreSnapshot(),
        { id: makeId("a"), role: "assistant", content: reply, packages },
      ]);
    } catch (err) {
      // Keep the customer's message on screen; the Retry button resends it.
      setError({ text: friendlyError(err) });
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  /** Re-sends the message that just failed, without duplicating it. */
  const retry = () => {
    if (sending || !error) return;
    const last = messages[messages.length - 1];
    if (last && last.role === "user") {
      const base = messages.slice(0, -1);
      commitMessages(base);
      void send(last.content, base);
      return;
    }
    setError(null);
  };

  const clearChat = () => {
    commitMessages([]);
    setError(null);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
  };

  return (
    <>
      {/* FAB */}
      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close assistant" : "Open CaterPro assistant"}
        aria-expanded={open}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-burgundy-700 text-cream-50 shadow-glow transition-colors hover:bg-burgundy-800"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="size-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="relative"
            >
              <MessageCircle className="size-6" />
              <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-burgundy-700 bg-saffron-400" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="CaterPro Assistant"
            className="fixed bottom-24 right-4 z-40 flex h-[min(32rem,calc(100dvh-8rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-lift"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border bg-gradient-to-br from-burgundy-700 to-burgundy-900 px-4 py-3.5">
              <span className="flex size-9 items-center justify-center rounded-full bg-cream-100/15">
                <CaterProMark className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-semibold text-cream-50">
                  CaterPro Assistant
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-cream-100/80">
                  <span className="size-1.5 rounded-full bg-herb-400" aria-hidden />
                  Online · asks nothing, answers everything
                </span>
              </span>
              <button
                type="button"
                onClick={clearChat}
                aria-label="Clear conversation"
                className="rounded-md p-1.5 text-cream-100/80 transition-colors hover:bg-cream-100/10 hover:text-cream-50"
              >
                <RotateCcw className="size-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              role="log"
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto bg-cream-50 p-4"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center gap-3 pt-6 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
                    <Sparkles className="size-5" aria-hidden />
                  </span>
                  <p className="font-display text-base font-semibold text-ink-900">
                    Hi! How can I help?
                  </p>
                  <p className="max-w-[16rem] text-xs leading-relaxed text-muted-foreground">
                    Ask about packages, booking, payments or cancellation —
                    I&apos;ve read the whole menu.
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void send(suggestion)}
                        disabled={sending}
                        className="rounded-full border border-burgundy-200 bg-card px-3.5 py-1.5 text-xs font-semibold text-burgundy-700 transition-colors hover:bg-burgundy-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex flex-col gap-1.5",
                      message.role === "user" ? "items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                        message.role === "user"
                          ? "rounded-br-md bg-burgundy-700 text-cream-50"
                          : "rounded-bl-md border border-border bg-card text-ink-800",
                      )}
                    >
                      {message.role === "assistant" ? (
                        <span className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-burgundy-700">
                          <Bot className="size-3" aria-hidden /> Assistant
                        </span>
                      ) : null}
                      <span className="whitespace-pre-wrap">{message.content}</span>
                    </div>

                    {/* Recommended packages → existing package details page */}
                    {message.role === "assistant" &&
                    message.packages &&
                    message.packages.length > 0 ? (
                      <div className="max-w-[92%] space-y-2">
                        <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-burgundy-700">
                          <Sparkles className="size-3" aria-hidden /> Recommended
                          packages
                        </p>
                        {message.packages.map((pkg) => (
                          <Link
                            key={pkg.id}
                            href={`/packages/${pkg.id}`}
                            className="block rounded-xl border border-border bg-card p-3 transition-colors hover:border-burgundy-300 hover:bg-burgundy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
                          >
                            <span className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold leading-snug text-ink-900">
                                {pkg.name}
                              </span>
                              <span className="whitespace-nowrap font-display text-sm font-semibold text-burgundy-700">
                                {formatCurrency(pkg.price)}
                                <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                                  {pkg.priceUnit || "per person"}
                                </span>
                              </span>
                            </span>
                            <span className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                              {guestsLabel(pkg) ? (
                                <>
                                  <Users className="size-3.5" aria-hidden />
                                  {guestsLabel(pkg)}
                                </>
                              ) : null}
                              <ArrowUpRight
                                className="ml-auto size-3.5 text-burgundy-700"
                                aria-hidden
                              />
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}

              {sending ? (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-card px-3.5 py-3 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin text-burgundy-700" aria-hidden />
                    Thinking…
                  </div>
                </div>
              ) : null}

              {error ? (
                <div role="alert" className="flex justify-start">
                  <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-red-200 bg-red-50 px-3.5 py-3 text-sm">
                    <p className="font-semibold text-red-700">
                      The assistant couldn&apos;t answer
                    </p>
                    <p className="mt-0.5 text-red-600">{error.text}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={retry}
                      disabled={sending}
                    >
                      <RotateCcw className="mr-1.5 size-3.5" aria-hidden />
                      Retry
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Composer */}
            <div className="border-t border-border bg-card p-3">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void send();
                }}
                className="flex items-end gap-2"
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Ask about packages, booking…"
                  aria-label="Message the assistant"
                  maxLength={MAX_MESSAGE_CHARS}
                  className="max-h-28 min-h-10 flex-1 resize-none rounded-lg border border-input bg-card px-3 py-2.5 text-sm shadow-soft placeholder:text-ink-400 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Send message"
                  disabled={sending || !input.trim()}
                >
                  <Send className="size-4" />
                </Button>
              </form>
              <p className="mt-1.5 text-center text-[10px] text-ink-400">
                AI answers are informational — confirm details with your caterer.
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
