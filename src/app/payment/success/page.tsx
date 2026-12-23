"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { buttonVariants } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<"loading" | "paid" | "error">("loading");
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [message, setMessage] = useState("Verifying your Stripe payment...");

  useEffect(() => {
    let active = true;

    async function confirm() {
      if (!sessionId) {
        if (active) {
          setStatus("error");
          setMessage("Missing Stripe session ID.");
        }
        return;
      }

      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/payments/confirm-session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sessionId }),
        });

        const json = (await res.json().catch(() => null)) as {
          data?: { transactionId?: string };
          error?: { message?: string };
        } | null;

        if (!res.ok) {
          throw new Error(json?.error?.message ?? "Payment verification failed");
        }

        if (active) {
          setStatus("paid");
          setTransactionId(json?.data?.transactionId ?? null);
          setMessage("Your payment has been confirmed and your order is now active.");
          window.dispatchEvent(new Event("greenbasket:cart-updated"));
        }
      } catch (err) {
        if (active) {
          setStatus("error");
          setMessage(err instanceof Error ? err.message : "Could not verify payment.");
        }
      }
    }

    void confirm();
    return () => {
      active = false;
    };
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="space-y-4 rounded-[12px] border border-border bg-card p-8 text-center">
        {status === "loading" && (
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
        )}
        {status === "paid" && <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />}
        {status === "error" && <AlertCircle className="mx-auto h-10 w-10 text-destructive" />}

        <h1 className="text-[26px] font-bold text-foreground">
          {status === "loading"
            ? "Confirming Payment"
            : status === "paid"
              ? "Payment Successful"
              : "Verification Issue"}
        </h1>

        <p className="text-[15px] text-muted-foreground">{message}</p>

        {transactionId && (
          <p className="rounded-[8px] bg-secondary px-3 py-2 text-[14px] font-semibold text-foreground">
            Transaction ID: {transactionId}
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/dashboard/customer/orders" className={buttonVariants({ variant: "default" })}>
            View My Orders
          </Link>
          <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-card" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-16 text-center text-sm text-muted-foreground">
              Loading payment confirmation...
            </div>
          }
        >
          <SuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
