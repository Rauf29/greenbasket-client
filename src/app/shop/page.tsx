"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ProductCard, ProductCardItem } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { publicEnv } from "@/lib/env";

interface CategoryOption {
  _id: string;
  name: string;
  slug: string;
}

interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const category = searchParams.get("category") ?? "";
  const urlSearch = searchParams.get("search") ?? "";
  const discounted = searchParams.get("discounted") === "true";
  const inStock = searchParams.get("inStock") === "true";
  const sort = searchParams.get("sort") ?? "newest";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories`);
        if (!res.ok) return;
        const json = (await res.json()) as { data?: CategoryOption[] };
        if (active) setCategories(json.data ?? []);
      } catch {
        // Ignore gracefully
      }
    }
    void loadCategories();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", "9");
        if (category) params.set("category", category);
        if (urlSearch.trim()) params.set("search", urlSearch.trim());
        if (discounted) params.set("discounted", "true");
        if (inStock) params.set("inStock", "true");
        if (sort && sort !== "newest") params.set("sort", sort);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);

        const res = await fetch(
          `${publicEnv.NEXT_PUBLIC_API_URL}/api/products?${params.toString()}`,
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          data?: ProductCardItem[];
          pagination?: PaginationMeta;
        };
        if (active) {
          setProducts(json.data ?? []);
          setPagination(json.pagination ?? null);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProducts();
    return () => {
      active = false;
    };
  }, [page, category, urlSearch, discounted, inStock, sort, minPrice, maxPrice]);

  function applyQueryParams(overrides: Record<string, string | number | boolean | undefined>) {
    const next = {
      category,
      search: urlSearch.trim(),
      discounted,
      inStock,
      sort,
      minPrice,
      maxPrice,
      page: 1,
      ...overrides,
    };

    const params = new URLSearchParams();
    if (next.category) params.set("category", String(next.category));
    if (next.search) params.set("search", String(next.search));
    if (next.discounted) params.set("discounted", "true");
    if (next.inStock) params.set("inStock", "true");
    if (next.sort && next.sort !== "newest") params.set("sort", String(next.sort));
    if (next.minPrice) params.set("minPrice", String(next.minPrice));
    if (next.maxPrice) params.set("maxPrice", String(next.maxPrice));
    if (Number(next.page) > 1) params.set("page", String(next.page));

    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  }

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    applyQueryParams({ search: searchInput.trim(), page: 1 });
  }

  function resetAllFilters() {
    setSearchInput("");
    router.push("/shop");
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-[1.2] text-foreground sm:text-[36px]">
            Shop Groceries
          </h1>
          <p className="mt-1 text-[16px] text-muted-foreground">
            Search, filter by category or price, and order fresh items from local stores.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {mobileFiltersOpen ? "Hide Filters" : "Show Filters"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Sidebar (sticky on desktop scroll, collapsible on mobile) */}
        <aside
          className={`min-w-0 space-y-6 lg:sticky lg:top-24 lg:col-span-3 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto ${
            mobileFiltersOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="space-y-6 rounded-[12px] border border-border bg-card p-5">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="space-y-2.5">
              <label htmlFor="shop-search" className="block text-[14px] font-semibold text-foreground">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="shop-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tomato, rice, milk..."
                  className="h-11 rounded-[8px] pl-9 text-[16px]"
                />
              </div>
              <Button type="submit" className="w-full">
                Search
              </Button>
            </form>

            {/* Category Filter */}
            <div className="space-y-2.5 border-t border-border pt-5">
              <p className="text-[14px] font-semibold text-foreground">Category</p>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => applyQueryParams({ category: "", page: 1 })}
                  className={`rounded-[8px] px-3 py-2 text-left text-[14px] transition-colors ${
                    category === ""
                      ? "bg-secondary font-semibold text-primary"
                      : "text-foreground hover:bg-secondary/60"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => applyQueryParams({ category: cat.slug, page: 1 })}
                    className={`rounded-[8px] px-3 py-2 text-left text-[14px] transition-colors ${
                      category === cat.slug
                        ? "bg-secondary font-semibold text-primary"
                        : "text-foreground hover:bg-secondary/60"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-2.5 border-t border-border pt-5">
              <p className="text-[14px] font-semibold text-foreground">Price Range (৳)</p>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => applyQueryParams({ minPrice: e.target.value, page: 1 })}
                  placeholder="Min"
                  className="h-11 rounded-[8px] text-[14px]"
                />
                <Input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => applyQueryParams({ maxPrice: e.target.value, page: 1 })}
                  placeholder="Max"
                  className="h-11 rounded-[8px] text-[14px]"
                />
              </div>
            </div>

            {/* Sort */}
            <div className="space-y-2.5 border-t border-border pt-5">
              <label htmlFor="shop-sort" className="block text-[14px] font-semibold text-foreground">
                Sort By
              </label>
              <Select
                value={sort}
                onValueChange={(value) => applyQueryParams({ sort: value ?? "newest", page: 1 })}
              >
                <SelectTrigger id="shop-sort" aria-label="Sort products" className="w-full">
                  <SelectValue placeholder="Newest First" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="name_asc">Name: A to Z</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quick Toggles */}
            <div className="space-y-3 border-t border-border pt-5">
              <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-foreground">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => applyQueryParams({ inStock: e.target.checked, page: 1 })}
                  className="h-4 w-4 accent-primary"
                />
                In stock only
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-foreground">
                <input
                  type="checkbox"
                  checked={discounted}
                  onChange={(e) => applyQueryParams({ discounted: e.target.checked, page: 1 })}
                  className="h-4 w-4 accent-primary"
                />
                Special offers only
              </label>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={resetAllFilters}
              className="w-full"
            >
              Reset Filters
            </Button>
          </div>
        </aside>

        {/* Right Product Grid */}
        <section className="min-w-0 lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-[12px] border border-border bg-card"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
                <SlidersHorizontal className="h-5 w-5 shrink-0 text-primary" />
                <span>No products match your current search or filters.</span>
              </div>
              <Button type="button" variant="outline" onClick={resetAllFilters}>
                Reset Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination (Challenge 4) */}
              {pagination && pagination.totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
                  <p className="text-[14px] text-muted-foreground">
                    Showing page {pagination.page} of {pagination.totalPages} ({pagination.totalItems}{" "}
                    products)
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!pagination.hasPrevPage}
                      onClick={() => applyQueryParams({ page: pagination.page - 1 })}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!pagination.hasNextPage}
                      onClick={() => applyQueryParams({ page: pagination.page + 1 })}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-muted-foreground">
              Loading shop...
            </div>
          }
        >
          <ShopContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
