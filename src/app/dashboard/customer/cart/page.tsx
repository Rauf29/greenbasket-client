"use client";

import { Minus, Plus, ShoppingCart, Store, Trash2 } from "lucide-react";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { Button, buttonVariants } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";

interface CartItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  effectivePrice: number;
  stock: number;
  isAvailable: boolean;
  storeId: string;
  storeName: string;
  quantity: number;
  lineTotal: number;
}

interface CartData {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
}

function CartBody() {
  const [cart, setCart] = useState<CartData>({ items: [], totalQuantity: 0, subtotal: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchCart() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: CartData };
        if (active && json.data) setCart(json.data);
      } catch {
        if (active) toast.error("Failed to load cart");
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchCart();
    return () => {
      active = false;
    };
  }, []);

  async function updateQuantity(productId: string, quantity: number) {
    setBusyId(productId);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart/items/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ quantity }),
      });

      const json = (await res.json().catch(() => null)) as {
        data?: CartData;
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        toast.error(json?.error?.message ?? "Could not update quantity");
        return;
      }

      if (json?.data) setCart(json.data);
      window.dispatchEvent(new Event("greenbasket:cart-updated"));
    } catch {
      toast.error("Unable to update cart");
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(productId: string) {
    setBusyId(productId);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart/items/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = (await res.json().catch(() => null)) as { data?: CartData } | null;
      if (!res.ok) {
        toast.error("Could not remove item");
        return;
      }
      if (json?.data) setCart(json.data);
      window.dispatchEvent(new Event("greenbasket:cart-updated"));
      toast.success("Item removed from cart");
    } catch {
      toast.error("Unable to remove item");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-[1.2] text-foreground sm:text-[36px]">
            My Cart
          </h1>
          <p className="mt-1 text-[16px] text-muted-foreground">
            Review your selected groceries before checkout.
          </p>
        </div>
        <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
          Continue Shopping
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-[12px] border border-border bg-card" />
          ))}
        </div>
      ) : cart.items.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[12px] border border-border bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
            <ShoppingCart className="h-5 w-5 shrink-0 text-primary" />
            <span>Your shopping cart is empty.</span>
          </div>
          <Link href="/shop" className={buttonVariants({ variant: "default" })}>
            Browse Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-8">
            {cart.items.map((item) => {
              const busy = busyId === item.productId;
              return (
                <div
                  key={item.productId}
                  className="flex flex-col gap-4 rounded-[12px] border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/products/${item.slug || item.productId}`}
                      className="h-20 w-24 shrink-0 overflow-hidden rounded-[8px] border border-border bg-secondary"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 space-y-1">
                      <Link
                        href={`/products/${item.slug || item.productId}`}
                        className="line-clamp-1 text-[17px] font-semibold text-foreground hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-center gap-1.5 text-[14px] text-muted-foreground">
                        <Store className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.storeName}</span>
                      </div>
                      <p className="text-[14px] text-muted-foreground">
                        ৳{item.effectivePrice} / {item.unit}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex h-10 items-center rounded-[8px] border border-border bg-background">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={busy || item.quantity <= 1}
                        onClick={() => void updateQuantity(item.productId, item.quantity - 1)}
                        className="flex h-full w-10 items-center justify-center text-foreground hover:bg-secondary disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-9 text-center text-[15px] font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={busy || item.quantity >= item.stock}
                        onClick={() => void updateQuantity(item.productId, item.quantity + 1)}
                        className="flex h-full w-10 items-center justify-center text-foreground hover:bg-secondary disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="min-w-20 text-right text-[18px] font-bold text-foreground">
                      ৳{item.lineTotal}
                    </p>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${item.name}`}
                      disabled={busy}
                      onClick={() => void removeItem(item.productId)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart Summary */}
          <aside className="lg:col-span-4">
            <div className="space-y-4 rounded-[12px] border border-border bg-card p-6 lg:sticky lg:top-24">
              <h2 className="text-[20px] font-bold text-foreground">Cart Summary</h2>
              <div className="space-y-2 border-t border-border pt-4 text-[15px]">
                <div className="flex justify-between text-muted-foreground">
                  <span>Total Items</span>
                  <span className="font-semibold text-foreground">{cart.totalQuantity}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-[18px] font-bold text-foreground">৳{cart.subtotal}</span>
                </div>
              </div>
              <p className="text-[13px] text-muted-foreground">
                Delivery charges are calculated at checkout based on store orders.
              </p>
              <Link
                href="/dashboard/customer/checkout"
                className={`${buttonVariants({ variant: "default" })} w-full`}
              >
                Proceed to Checkout
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CustomerCartPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-card" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-muted-foreground">
              Loading cart...
            </div>
          }
        >
          <ProtectedRoute>
            <CartBody />
          </ProtectedRoute>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
