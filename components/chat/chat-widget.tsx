"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  MessageCircle,
  Send,
  Sparkles,
  X,
  Loader2,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { CaterProMark } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const STORAGE_KEY = "caterpro-chat-history";

const SUGGESTIONS = [
  "How do I book a package?",
  "What's in a wedding package?",
  "Can I cancel my booking?",
  "How does payment work?",
];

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

function replyFrom(payload: unknown): string {
  const body = payload as Record<string, unknown> | null;
  const direct =
    (typeof body?.reply === "string" && body.reply) ||
    (typeof body?.message === "string" && body.message) ||
    (typeof body?.content === "string" && body.content) ||
    "";
  if (direct) return direct;
  const nested = body?.data as Record<string, unknown> | undefined;
  if (nested && typeof nested.reply === "string") return nested.reply;
  return "I'm sorry — I couldn't generate a reply just now. Try rephrasing your question.";
}

/**
 * Floating AI concierge: answers questions about packages, booking and
 * payments. Conversation history persists in localStorage and is sent as
 * context so follow-up questions make sense.
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Hydrate persisted history after mount (client only).
  useEffect(() => {
    setMessages(loadHistory());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveHistory(messages);
  }, [messages, loaded]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending, open]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || sending) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const payload = await api.post(
        endpoints.aiChat,
        {
          message: content,
          history: nextMessages.slice(-10).map(({ role, content: body }) => ({
            role,
            content: body,
          })),
        },
        { quiet: true, redirectOn403: false },
      );
      setMessages((current) => [
        ...current,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: replyFrom(payload),
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            "I couldn't reach the server just now. Check your connection and try again.",
        },
      ]);
      toast.error("The assistant is unreachable right now");
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    setMessages([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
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
        aria-label={open ? "Close assistant" : "Open AI assistant"}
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
            aria-label="CaterPro AI assistant"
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
                        className="rounded-full border border-burgundy-200 bg-card px-3.5 py-1.5 text-xs font-semibold text-burgundy-700 transition-colors hover:bg-burgundy-50"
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
                      "flex",
                      message.role === "user" ? "justify-end" : "justify-start",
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
