"use client";

import { AlertCircle, MapPin, Minus, Phone, Plus, Store } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { Button, buttonVariants } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";

interface ProductDetail {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  isAvailable: boolean;
  categoryId?: { _id?: string; name?: string; slug?: string } | null;
  storeId?: {
    _id?: string;
    name?: string;
    slug?: string;
    address?: string;
    phone?: string;
  } | null;
}

function ProductDetailsBody() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      if (!id) return;
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(
          `${publicEnv.NEXT_PUBLIC_API_URL}/api/products/${encodeURIComponent(id)}`,
        );
        if (!res.ok) {
          throw new Error("Product not found");
        }
        const json = (await res.json()) as { data?: ProductDetail };
        if (active) {
          setProduct(json.data ?? null);
        }
      } catch {
        if (active) {
          setErrorMsg("We could not load this product.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleAddToCart() {
    if (!product) return;
    setAdding(true);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: product._id, quantity }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        toast.error(body?.error?.message ?? "Could not add item to cart.");
        return;
      }

      window.dispatchEvent(new Event("greenbasket:cart-updated"));
      toast.success(`${quantity} × ${product.name} added to cart`);
    } catch {
      toast.error("Unable to reach server. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="aspect-[4/3] animate-pulse rounded-[12px] border border-border bg-card lg:col-span-6" />
          <div className="h-80 animate-pulse rounded-[12px] border border-border bg-card lg:col-span-6" />
        </div>
      </div>
    );
  }

  if (errorMsg || !product) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-4 rounded-[12px] border border-border bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
            <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
            <span>{errorMsg ?? "Product not found."}</span>
          </div>
          <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - (product.discountPrice as number)) / product.price) * 100)
    : 0;
  const inStock = product.isAvailable && product.stock > 0;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-2 text-[14px] text-muted-foreground">
        <Link href="/shop" className="hover:text-primary">
          Shop
        </Link>
        <span>/</span>
        {product.categoryId?.slug && (
          <>
            <Link
              href={`/shop?category=${encodeURIComponent(product.categoryId.slug)}`}
              className="hover:text-primary"
            >
              {product.categoryId.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate text-foreground">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Product Image */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-border bg-card">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {hasDiscount && (
              <span className="absolute left-4 top-4 rounded-[4px] bg-destructive px-2.5 py-1 text-[12px] font-semibold text-destructive-foreground">
                -{discountPercent}%
              </span>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-[4px] bg-secondary px-2.5 py-1 text-[12px] font-semibold text-primary">
              {product.categoryId?.name ?? "Grocery"}
            </span>
            <span className="rounded-[4px] border border-border bg-card px-2.5 py-1 text-[12px] font-semibold text-foreground">
              Unit: {product.unit}
            </span>
            <span
              className={`rounded-[4px] px-2.5 py-1 text-[12px] font-semibold ${
                inStock
                  ? "bg-secondary text-foreground"
                  : "bg-foreground text-card"
              }`}
            >
              {inStock ? `In stock (${product.stock} available)` : "Out of stock"}
            </span>
          </div>

          <h1 className="text-[28px] font-bold leading-[1.2] text-foreground sm:text-[36px]">
            {product.name}
          </h1>

          <div className="flex items-baseline gap-3">
            <span className="text-[28px] font-bold leading-[1.2] text-foreground">
              ৳{hasDiscount ? product.discountPrice : product.price}
            </span>
            {hasDiscount && (
              <span className="text-[18px] text-muted-foreground line-through">
                ৳{product.price}
              </span>
            )}
          </div>

          <p className="max-w-[65ch] text-[16px] leading-[1.6] text-muted-foreground">
            {product.description}
          </p>

          {/* Quantity + Add to Cart */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="inline-flex h-11 items-center rounded-[8px] border border-border bg-card">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={!inStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-full w-11 items-center justify-center text-foreground hover:bg-secondary disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-[15px] font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={!inStock || quantity >= product.stock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="flex h-full w-11 items-center justify-center text-foreground hover:bg-secondary disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              type="button"
              disabled={!inStock || adding}
              onClick={handleAddToCart}
              className="flex-1 sm:flex-initial sm:min-w-48"
            >
              {!inStock ? "Out of stock" : adding ? "Adding..." : "Add to Cart"}
            </Button>
          </div>

          {/* Store Information */}
          {product.storeId && (
            <div className="mt-2 space-y-2 rounded-[12px] border border-border bg-card p-5">
              <div className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
                <Store className="h-4 w-4 text-primary" />
                <span>Sold by {product.storeId.name}</span>
              </div>
              {product.storeId.address && (
                <div className="flex items-center gap-2 text-[14px] text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{product.storeId.address}</span>
                </div>
              )}
              {product.storeId.phone && (
                <div className="flex items-center gap-2 text-[14px] text-muted-foreground">
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{product.storeId.phone}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-card" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-muted-foreground">
              Loading product...
            </div>
          }
        >
          <ProtectedRoute>
            <ProductDetailsBody />
          </ProtectedRoute>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
