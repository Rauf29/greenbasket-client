"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ProductCard, ProductCardItem } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
        params.set("limit", "8");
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
      <div className="mb-8">
        <h1 className="text-[28px] font-bold leading-[1.2] text-foreground sm:text-[36px]">
          Shop Groceries
        </h1>
        <p className="mt-1 text-[16px] text-muted-foreground">
          Search, filter by category or price, and order fresh items from local stores.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="mb-8 space-y-4 rounded-[12px] border border-border bg-card p-4 sm:p-6">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search vegetables, fruits, rice, milk..."
              className="h-11 rounded-[8px] pl-9 text-[16px]"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => applyQueryParams({ category: e.target.value, page: 1 })}
            className="h-11 rounded-[8px] border border-border bg-card px-3 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <Input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => applyQueryParams({ minPrice: e.target.value, page: 1 })}
            placeholder="Min price (৳)"
            className="h-11 rounded-[8px] text-[14px]"
          />

          <Input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => applyQueryParams({ maxPrice: e.target.value, page: 1 })}
            placeholder="Max price (৳)"
            className="h-11 rounded-[8px] text-[14px]"
          />

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => applyQueryParams({ sort: e.target.value, page: 1 })}
            className="h-11 rounded-[8px] border border-border bg-card px-3 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>

          <div className="flex items-center gap-4 px-1">
            <label className="flex cursor-pointer items-center gap-2 text-[14px] text-foreground">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => applyQueryParams({ inStock: e.target.checked, page: 1 })}
                className="h-4 w-4 accent-primary"
              />
              In stock
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[14px] text-foreground">
              <input
                type="checkbox"
                checked={discounted}
                onChange={(e) => applyQueryParams({ discounted: e.target.checked, page: 1 })}
                className="h-4 w-4 accent-primary"
              />
              Offers
            </label>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
