"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { buttonVariants } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";

function FailContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) return;
    void fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/payments/fail-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ sessionId }),
    });
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="space-y-4 rounded-[12px] border border-border bg-card p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-destructive" />
        <h1 className="text-[26px] font-bold text-foreground">Payment Failed</h1>
        <p className="text-[15px] text-muted-foreground">
          The payment could not be completed. Reserved inventory has been released—please try again
          or choose Cash on Delivery.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/dashboard/customer/checkout"
            className={buttonVariants({ variant: "default" })}
          >
            Try Again
          </Link>
          <Link href="/dashboard/customer/cart" className={buttonVariants({ variant: "outline" })}>
            Return to Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-card" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-16 text-center text-sm text-muted-foreground">Loading...</div>
          }
        >
          <FailContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
