"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  BadgePercent,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Leaf,
  PackageOpen,
  ShieldCheck,
  ShoppingBasket,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard, ProductCardItem } from "@/components/product-card";
import { buttonVariants } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

const HERO_SLIDES = [
  {
    title: "Order fresh vegetables and daily groceries today",
    description:
      "Browse neighborhood grocery stores, check live stock, and get your kitchen essentials delivered to your door.",
    cta: "Shop Now",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Fresh vegetables and groceries arranged in a market basket",
  },
  {
    title: "Save on seasonal produce and weekly pantry deals",
    description:
      "Compare regular and discounted prices across local stores with transparent unit rates.",
    cta: "Shop Offers",
    href: "/shop?discounted=true",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Colorful fresh fruits and greens ready for delivery",
  },
  {
    title: "Plan weekly groceries with our AI shopping helper",
    description:
      "Get meal-based ingredient lists, unit guidance, and available alternatives straight from the catalogue.",
    cta: "Browse Catalogue",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1579113800032-c38bd7635818?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Assorted fresh market produce and cooking ingredients",
  },
];

const BENEFITS = [
  {
    icon: Leaf,
    title: "Fresh and Quality Products",
    description: "Directly listed by local grocery stores with live inventory tracking.",
  },
  {
    icon: BadgePercent,
    title: "Affordable Prices",
    description: "Clear unit pricing with active product discounts and no hidden fees.",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    description: "Follow every stage from store confirmation until your order arrives.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    description: "Pay online with Stripe Checkout or choose Cash on Delivery.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Browse local stores",
    description: "Search products by name, category, price range, and availability.",
  },
  {
    step: "2",
    title: "Review cart and checkout",
    description: "Adjust quantities, enter your delivery address, and select a payment method.",
  },
  {
    step: "3",
    title: "Receive your groceries",
    description: "Store managers prepare your order and update delivery status in real time.",
  },
];

const FAQS = [
  {
    q: "How does multi-store ordering work?",
    a: "You can add items from different stores into one cart. At checkout, GreenBasket creates separate store orders so each manager can prepare and deliver your items.",
  },
  {
    q: "What payment methods are supported?",
    a: "You can pay online using Stripe (Test Mode) or select Cash on Delivery when placing your order.",
  },
  {
    q: "Can I cancel an order after placing it?",
    a: "Yes. Customers can cancel orders from My Orders while the status is pending or confirmed, and stock is restored automatically.",
  },
  {
    q: "How does the AI Grocery Assistant help?",
    a: "Ask it for weekly grocery lists, meal ingredients, unit explanations, or substitutes for out-of-stock products based on our live catalogue.",
  },
];

export function HomeSections() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [featured, setFeatured] = useState<ProductCardItem[]>([]);
  const [offers, setOffers] = useState<ProductCardItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [catRes, featuredRes, offersRes] = await Promise.all([
          fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories`),
          fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/products?featured=true&limit=4`),
          fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/products?discounted=true&limit=4`),
        ]);

        if (active && catRes.ok) {
          const catJson = (await catRes.json()) as { data?: CategoryItem[] };
          setCategories((catJson.data ?? []).slice(0, 6));
        }

        if (active && featuredRes.ok) {
          const json = (await featuredRes.json()) as { data?: ProductCardItem[] };
          if (json.data && json.data.length > 0) {
            setFeatured(json.data);
          } else {
            const fallbackRes = await fetch(
              `${publicEnv.NEXT_PUBLIC_API_URL}/api/products?limit=4`,
            );
            if (fallbackRes.ok) {
              const fb = (await fallbackRes.json()) as { data?: ProductCardItem[] };
              setFeatured(fb.data ?? []);
            }
          }
        }

        if (active && offersRes.ok) {
          const json = (await offersRes.json()) as { data?: ProductCardItem[] };
          setOffers(json.data ?? []);
        }
      } catch {
        // Handled cleanly with empty states
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-12 pb-16 sm:space-y-16">
        {/* 1. Full-width #E5EFE6 Hero (Left heading max 3 lines + button, Right 55% photo) */}
        <section className="w-full bg-secondary">
          <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
            <div className="flex flex-col items-center gap-8 lg:flex-row lg:gap-12">
              <div className="w-full lg:w-[45%]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slideIndex}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <h1 className="line-clamp-3 text-[34px] font-bold leading-[1.1] tracking-tight text-foreground sm:text-[52px]">
                      {currentSlide.title}
                    </h1>
                    <p className="max-w-[48ch] text-[16px] leading-[1.6] text-muted-foreground">
                      {currentSlide.description}
                    </p>
                    <div className="pt-2">
                      <Link
                        href={currentSlide.href}
                        className={buttonVariants({ variant: "default" })}
                      >
                        {currentSlide.cta}
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-6 flex items-center gap-4">
                  <span className="text-[14px] font-semibold tabular-nums text-muted-foreground">
                    0{slideIndex + 1} / 0{HERO_SLIDES.length}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Previous slide"
                      onClick={() =>
                        setSlideIndex(
                          (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
                        )
                      }
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-border bg-card text-foreground hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next slide"
                      onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-border bg-card text-foreground hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-[55%]">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-border bg-card">
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.imageAlt}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Shop by Category (6 photo tiles, horizontal scroll on mobile) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[24px] font-bold leading-[1.25] text-foreground sm:text-[30px]">
              Shop by Category
            </h2>
            <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
              View All
            </Link>
          </div>

          {loading ? (
            <div className="flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-36 w-40 shrink-0 animate-pulse rounded-[12px] border border-border bg-card lg:w-auto"
                />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
                <ShoppingBasket className="h-5 w-5 shrink-0 text-primary" />
                <span>No categories available yet.</span>
              </div>
              <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex w-36 shrink-0 flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[12px] lg:w-auto"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-border bg-card">
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-secondary text-primary">
                        <ShoppingBasket className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <span className="text-[14px] font-semibold leading-[1.4] text-foreground group-hover:text-primary">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </motion.section>

        {/* 3. Featured Products (Dynamic 4-column) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[24px] font-bold leading-[1.25] text-foreground sm:text-[30px]">
                Featured Products
              </h2>
              <p className="mt-1 max-w-[65ch] text-[16px] text-muted-foreground">
                Fresh items available across our partner grocery stores.
              </p>
            </div>
            <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
              View All
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-[12px] border border-border bg-card"
                />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
                <PackageOpen className="h-5 w-5 shrink-0 text-primary" />
                <span>No featured products are listed right now.</span>
              </div>
              <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </motion.section>

        {/* 4. Special Offers (#FDF3D7 warm band) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.3 }}
          className="bg-[#FDF3D7] py-12 dark:bg-[#262012] sm:py-16"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[24px] font-bold leading-[1.25] text-foreground sm:text-[30px]">
                  Special Offers
                </h2>
                <p className="mt-1 max-w-[65ch] text-[16px] text-muted-foreground">
                  Products with active store discounts right now.
                </p>
              </div>
              <Link
                href="/shop?discounted=true"
                className={buttonVariants({ variant: "outline" })}
              >
                View All
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-[12px] border border-border bg-card"
                  />
                ))}
              </div>
            ) : offers.length === 0 ? (
              <div className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
                  <BadgePercent className="h-5 w-5 shrink-0 text-destructive" />
                  <span>No discounted offers are active right now.</span>
                </div>
                <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
                  Browse Shop
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {offers.map((product) => (
                  <ProductCard key={product._id} product={product} variant="offer" />
                ))}
              </div>
            )}
          </div>
        </motion.section>

        {/* 5. Why Choose GreenBasket? (Simple 4-column, NO card boxes) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8"
        >
          <h2 className="text-[24px] font-bold leading-[1.25] text-foreground sm:text-[30px]">
            Why Choose GreenBasket?
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2.5">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-secondary text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-[17px] font-semibold leading-[1.35] text-foreground sm:text-[18px]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[1.5] text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* 6. Extra Section 1: How It Works (Numbered steps) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8"
        >
          <h2 className="text-[24px] font-bold leading-[1.25] text-foreground sm:text-[30px]">
            How It Works
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col gap-3 rounded-[12px] border border-border bg-card p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-primary text-[14px] font-semibold text-primary-foreground">
                  {item.step}
                </span>
                <h3 className="text-[17px] font-semibold leading-[1.35] text-foreground sm:text-[18px]">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[1.5] text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* 7. Extra Section 2: FAQ Accordion */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8"
        >
          <h2 className="text-[24px] font-bold leading-[1.25] text-foreground sm:text-[30px]">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 divide-y divide-border rounded-[12px] border border-border bg-card">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-[16px] font-semibold text-foreground hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-[14px] leading-[1.6] text-muted-foreground">
                      <p className="max-w-[65ch]">{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
