"use client";

import { Loader2, Send, Sparkles, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publicEnv } from "@/lib/env";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Weekly grocery list",
  "Healthy breakfast ideas",
  "Alternatives for out-of-stock spices",
  "Explain rice & dal units",
];

export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      role: "assistant",
      content:
        "Hi! Ask me for grocery recommendations, weekly shopping lists, meal ingredients, or alternatives for out-of-stock items.",
    },
  ]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextHistory = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/ai/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6),
        }),
      });

      const json = (await res.json().catch(() => null)) as {
        data?: { reply?: string };
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        setMessages([
          ...nextHistory,
          {
            role: "assistant",
            content:
              json?.error?.message ??
              "The AI assistant is temporarily unavailable. Please try again shortly.",
          },
        ]);
        return;
      }

      setMessages([
        ...nextHistory,
        {
          role: "assistant",
          content: json?.data?.reply ?? "Sorry, I could not generate an answer.",
        },
      ]);
    } catch {
      setMessages([
        ...nextHistory,
        {
          role: "assistant",
          content: "Could not reach the server. Please check your connection and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <Button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Grocery Assistant"
          className="h-12 rounded-full px-5 shadow-lg"
        >
          <Sparkles className="h-4 w-4" />
          <span>Grocery AI</span>
        </Button>
      ) : (
        <div className="flex h-[480px] w-[340px] flex-col overflow-hidden rounded-[12px] border border-border bg-card shadow-lg sm:w-[380px]">
          <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <span className="text-[15px] font-semibold">GreenBasket AI Assistant</span>
            </div>
            <button
              type="button"
              aria-label="Close AI assistant"
              onClick={() => setOpen(false)}
              className="rounded-[4px] p-1 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`rounded-[10px] px-3.5 py-2.5 text-[14px] leading-[1.5] whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "ml-8 bg-primary text-primary-foreground"
                    : "mr-6 border border-border bg-background text-foreground"
                }`}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="mr-6 flex items-center gap-2 rounded-[10px] border border-border bg-background px-3.5 py-2.5 text-[14px] text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-border bg-background px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(prompt)}
                className="rounded-[4px] border border-border bg-card px-2 py-1 text-[12px] text-foreground hover:bg-secondary disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border p-3">
            <Input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about groceries, meals, units..."
              className="h-10 flex-1 rounded-[8px] text-[14px]"
            />
            <Button type="submit" size="icon" disabled={loading || !input.trim()} className="h-10 w-10">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
