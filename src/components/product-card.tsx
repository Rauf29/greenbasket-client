"use client";

import { Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { publicEnv } from "@/lib/env";

export interface ProductCardItem {
  _id: string;
  name: string;
  slug: string;
  image: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  isAvailable: boolean;
  categoryId?: { _id?: string; name?: string; slug?: string } | null;
  storeId?: { _id?: string; name?: string; slug?: string } | null;
}

interface ProductCardProps {
  product: ProductCardItem;
  currencySymbol?: string;
  variant?: "default" | "offer";
}

export function ProductCard({
  product,
  currencySymbol = "৳",
  variant = "default",
}: ProductCardProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [adding, setAdding] = useState(false);

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - (product.discountPrice as number)) / product.price) * 100)
    : 0;
  const inStock = product.isAvailable && product.stock > 0;

  async function handleAddToCart() {
    if (!session?.user) {
      toast.info("Please log in to add items to your cart.");
      router.push(`/login?redirect=/products/${product.slug || product._id}`);
      return;
    }

    setAdding(true);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        toast.error(body?.error?.message ?? "Could not add item to cart.");
        return;
      }

      window.dispatchEvent(new Event("greenbasket:cart-updated"));
      toast.success(`${product.name} added to cart`);
    } catch {
      toast.error("Unable to reach server. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-border bg-card">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-[4px] bg-destructive px-2 py-0.5 text-[12px] font-semibold leading-[1.4] text-destructive-foreground">
            -{discountPercent}%
          </span>
        )}
        <span
          className={`absolute right-3 top-3 rounded-[4px] px-2 py-0.5 text-[12px] font-semibold leading-[1.4] ${
            inStock
              ? "bg-secondary text-foreground"
              : "bg-foreground text-card"
          }`}
        >
          {inStock ? "In stock" : "Out of stock"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[14px] leading-[1.5] text-muted-foreground">
          <span className="truncate font-medium text-primary">
            {product.categoryId?.name ?? "Grocery"}
          </span>
          <span className="shrink-0">{product.unit}</span>
        </div>

        <h3 className="mt-1 line-clamp-2 text-[17px] font-semibold leading-[1.35] text-foreground sm:text-[18px]">
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-[14px] leading-[1.5] text-muted-foreground">
          <Store className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{product.storeId?.name ?? "Local Partner Store"}</span>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-[18px] font-bold leading-[1.2] text-foreground sm:text-[20px]">
            {currencySymbol}
            {hasDiscount ? product.discountPrice : product.price}
          </span>
          {hasDiscount && (
            <span className="text-[14px] text-muted-foreground line-through">
              {currencySymbol}
              {product.price}
            </span>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Link
            href={`/products/${product.slug || product._id}`}
            className={`${buttonVariants({ variant: "outline" })} w-full`}
          >
            {variant === "offer" ? "Shop Now" : "View Details"}
          </Link>
          <Button
            type="button"
            disabled={!inStock || adding}
            onClick={handleAddToCart}
            className="w-full"
          >
            {!inStock ? "Out of stock" : adding ? "Adding..." : "Add to Cart"}
          </Button>
        </div>
      </div>
    </article>
  );
}
