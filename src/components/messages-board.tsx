"use client";

import { Loader2, MessageSquare, RefreshCw, Send } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { publicEnv } from "@/lib/env";

interface StoreOption {
  _id: string;
  name: string;
}

interface ThreadMessage {
  _id: string;
  senderRole: "admin" | "store_manager";
  orderNumber?: string;
  message: string;
  createdAt: string;
  senderId?: { name?: string; role?: string } | null;
  storeId?: { _id?: string; name?: string } | null;
}

export function MessagesBoard({ role }: { role: "admin" | "store_manager" }) {
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [orderNumber, setOrderNumber] = useState("");
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadMessages = useCallback(
    async (storeIdToFetch?: string) => {
      const query =
        role === "admin" && storeIdToFetch
          ? `?storeId=${encodeURIComponent(storeIdToFetch)}`
          : "";
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/messages${query}`, {
        credentials: "include",
      });
      if (res.ok) {
        const json = (await res.json()) as { data?: ThreadMessage[] };
        setMessages(json.data ?? []);
        await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/messages/read`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(
            role === "admin" && storeIdToFetch ? { storeId: storeIdToFetch } : {},
          ),
        }).catch(() => null);
        window.dispatchEvent(new Event("greenbasket:messages-read"));
      }
    },
    [role],
  );

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        if (role === "admin") {
          const storeRes = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/stores`, {
            credentials: "include",
          });
          if (active && storeRes.ok) {
            const storeJson = (await storeRes.json()) as { data?: StoreOption[] };
            const list = storeJson.data ?? [];
            setStores(list);
            const firstId = list[0]?._id ?? "";
            setSelectedStoreId(firstId);
            await loadMessages(firstId);
            return;
          }
        }
        if (active) {
          await loadMessages();
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [role, loadMessages]);

  async function handleStoreChange(nextStoreId: string) {
    setSelectedStoreId(nextStoreId);
    setLoading(true);
    try {
      await loadMessages(nextStoreId);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!messageText.trim()) return;
    if (role === "admin" && !selectedStoreId) {
      toast.error("Please select a store first");
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          storeId: role === "admin" ? selectedStoreId : undefined,
          orderNumber: orderNumber.trim() || undefined,
          message: messageText.trim(),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        data?: ThreadMessage;
        error?: { message?: string };
      } | null;

      if (!res.ok || !json?.data) {
        toast.error(json?.error?.message ?? "Failed to send message");
        return;
      }

      setMessages((prev) => [...prev, json.data!]);
      setMessageText("");
      setOrderNumber("");
    } catch {
      toast.error("Unable to send message");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border bg-card p-4">
        <div className="space-y-0.5">
          <h2 className="text-[16px] font-bold text-foreground">
            {role === "admin" ? "Store Coordination Messages" : "Message Platform Admin"}
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Coordinate on order cancellations, delivery confirmation, or refund approvals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {role === "admin" && stores.length > 0 && (
            <Select
              value={selectedStoreId}
              onValueChange={(v) => {
                if (v) void handleStoreChange(v);
              }}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Select store">
                  {stores.find((s) => s._id === selectedStoreId)?.name ?? "Select store"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {stores.map((store) => (
                  <SelectItem key={store._id} value={store._id}>
                    {store.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadMessages(selectedStoreId)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-[12px] border border-border bg-card p-4">
        {loading ? (
          <div className="h-40 animate-pulse rounded-[8px] bg-secondary" />
        ) : messages.length === 0 ? (
          <div className="flex items-center gap-3 py-8 text-[14px] text-muted-foreground">
            <MessageSquare className="h-5 w-5 text-primary" />
            <span>No messages yet. Start a conversation below.</span>
          </div>
        ) : (
          <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
            {messages.map((msg) => {
              const isMine = msg.senderRole === role;
              return (
                <div
                  key={msg._id}
                  className={`rounded-[10px] border border-border p-3.5 ${
                    isMine ? "bg-secondary/60" : "bg-background"
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">
                        {msg.senderId?.name ?? (msg.senderRole === "admin" ? "Admin" : "Manager")}
                      </span>
                      <span className="rounded-[4px] bg-secondary px-1.5 py-0.5 text-[11px] font-semibold uppercase text-primary">
                        {msg.senderRole === "admin" ? "Admin" : "Store Manager"}
                      </span>
                      {msg.orderNumber && (
                        <span className="rounded-[4px] border border-border bg-card px-1.5 py-0.5 text-[11px] font-semibold text-foreground">
                          Order #{msg.orderNumber}
                        </span>
                      )}
                    </div>
                    <span className="text-muted-foreground">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[14px] text-foreground">{msg.message}</p>
                </div>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSend} className="space-y-3 border-t border-border pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="msg-order">Order # (optional)</Label>
              <Input
                id="msg-order"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. GB-819649-F78003"
                className="h-10 rounded-[8px]"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="msg-body">Message</Label>
              <div className="flex gap-2">
                <Input
                  id="msg-body"
                  required
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Write update about delivery, cancellation, or refund..."
                  className="h-10 rounded-[8px]"
                />
                <Button type="submit" disabled={sending}>
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Send
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
