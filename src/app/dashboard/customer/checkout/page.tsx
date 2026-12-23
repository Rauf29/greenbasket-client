"use client";

import { CreditCard, Loader2, ShoppingBag, Store, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { publicEnv } from "@/lib/env";

interface PreviewOrderItem {
  productId: string;
  name: string;
  unit: string;
  effectivePrice: number;
  quantity: number;
  lineTotal: number;
}

interface StoreOrderPreview {
  storeId: string;
  storeName: string;
  items: PreviewOrderItem[];
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
}

interface CheckoutPreview {
  currency: string;
  currencySymbol: string;
  storeOrders: StoreOrderPreview[];
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
}

function CheckoutBody() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [preview, setPreview] = useState<CheckoutPreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState(session?.user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "STRIPE">("STRIPE");

  useEffect(() => {
    let active = true;
    async function loadPreview() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/orders/checkout-preview`, {
          credentials: "include",
        });
        if (!res.ok) {
          if (active) setPreview(null);
          return;
        }
        const json = (await res.json()) as { data?: CheckoutPreview };
        if (active && json.data) {
          setPreview(json.data);
        }
      } catch {
        if (active) toast.error("Failed to load checkout summary");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadPreview();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!preview) return;
    setSubmitting(true);

    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/orders/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          deliveryAddress: {
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
          },
          paymentMethod,
        }),
      });

      const json = (await res.json().catch(() => null)) as {
        data?: { checkoutUrl?: string | null };
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        toast.error(json?.error?.message ?? "Could not place order");
        return;
      }

      if (paymentMethod === "STRIPE" && json?.data?.checkoutUrl) {
        window.location.href = json.data.checkoutUrl;
        return;
      }

      window.dispatchEvent(new Event("greenbasket:cart-updated"));
      toast.success("Order placed successfully!");
      router.push("/dashboard/customer/orders");
    } catch {
      toast.error("Something went wrong during checkout");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold leading-[1.2] text-foreground sm:text-[36px]">
          Checkout
        </h1>
        <p className="mt-1 text-[16px] text-muted-foreground">
          Enter your delivery details and choose your payment method.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-[12px] border border-border bg-card lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-[12px] border border-border bg-card lg:col-span-5" />
        </div>
      ) : !preview || preview.storeOrders.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[12px] border border-border bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
            <ShoppingBag className="h-5 w-5 shrink-0 text-primary" />
            <span>Your cart is empty. Add items before checking out.</span>
          </div>
          <Link href="/shop" className={buttonVariants({ variant: "default" })}>
            Browse Shop
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Delivery & Payment Form */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-4 rounded-[12px] border border-border bg-card p-6">
              <h2 className="text-[20px] font-bold text-foreground">Delivery Information</h2>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-name">Customer Name</Label>
                <Input
                  id="checkout-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="h-11 rounded-[8px] text-[16px]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-phone">Contact Number</Label>
                <Input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1700-000000"
                  className="h-11 rounded-[8px] text-[16px]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-address">Delivery Address</Label>
                <textarea
                  id="checkout-address"
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, Road, Area, City"
                  className="w-full rounded-[8px] border border-border bg-card px-3 py-2 text-[16px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="space-y-4 rounded-[12px] border border-border bg-card p-6">
              <h2 className="text-[20px] font-bold text-foreground">Payment Method</h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("STRIPE")}
                  className={`flex items-center gap-3 rounded-[12px] border p-4 text-left transition-colors ${
                    paymentMethod === "STRIPE"
                      ? "border-primary bg-secondary"
                      : "border-border bg-card hover:bg-secondary/50"
                  }`}
                >
                  <CreditCard className="h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-[15px] font-semibold text-foreground">Pay with Stripe</p>
                    <p className="text-[13px] text-muted-foreground">Card / Test Mode Checkout</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("COD")}
                  className={`flex items-center gap-3 rounded-[12px] border p-4 text-left transition-colors ${
                    paymentMethod === "COD"
                      ? "border-primary bg-secondary"
                      : "border-border bg-card hover:bg-secondary/50"
                  }`}
                >
                  <Truck className="h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-[15px] font-semibold text-foreground">Cash on Delivery</p>
                    <p className="text-[13px] text-muted-foreground">Pay when groceries arrive</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5">
            <div className="space-y-5 rounded-[12px] border border-border bg-card p-6 lg:sticky lg:top-24">
              <h2 className="text-[20px] font-bold text-foreground">Order Summary</h2>

              <div className="space-y-4">
                {preview.storeOrders.map((storeOrder) => (
                  <div
                    key={storeOrder.storeId}
                    className="space-y-2 rounded-[8px] border border-border bg-background p-4"
                  >
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-primary">
                      <Store className="h-4 w-4" />
                      <span>{storeOrder.storeName}</span>
                    </div>
                    <ul className="space-y-1 text-[14px] text-muted-foreground">
                      {storeOrder.items.map((item) => (
                        <li key={item.productId} className="flex justify-between gap-2">
                          <span className="truncate">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="shrink-0 font-medium text-foreground">
                            {preview.currencySymbol}
                            {item.lineTotal}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex justify-between border-t border-border pt-2 text-[13px] text-muted-foreground">
                      <span>Store Delivery Fee</span>
                      <span>
                        {storeOrder.deliveryFee === 0
                          ? "Free"
                          : `${preview.currencySymbol}${storeOrder.deliveryFee}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-border pt-4 text-[15px]">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>
                    {preview.currencySymbol}
                    {preview.subtotal}
                  </span>
                </div>
                {preview.discountTotal > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Discount Savings</span>
                    <span>
                      -{preview.currencySymbol}
                      {preview.discountTotal}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Charge</span>
                  <span>
                    {preview.deliveryFee === 0
                      ? "Free"
                      : `${preview.currencySymbol}${preview.deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-[18px] font-bold text-foreground">
                  <span>Total Payable</span>
                  <span>
                    {preview.currencySymbol}
                    {preview.totalAmount}
                  </span>
                </div>
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {paymentMethod === "STRIPE" ? "Proceed to Stripe Payment" : "Place COD Order"}
              </Button>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-card" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-muted-foreground">
              Loading checkout...
            </div>
          }
        >
          <ProtectedRoute>
            <CheckoutBody />
          </ProtectedRoute>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
