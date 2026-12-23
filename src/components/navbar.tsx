"use client";

import {
  ChevronDown,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  ShoppingCart,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient, getDashboardPathByRole, SessionUser } from "@/lib/auth-client";
import { publicEnv } from "@/lib/env";

interface MiniCartItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  effectivePrice: number;
  quantity: number;
  lineTotal: number;
}

interface MiniCartData {
  items: MiniCartItem[];
  totalQuantity: number;
  subtotal: number;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = (session?.user ?? null) as SessionUser | null;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<MiniCartData>({ items: [], totalQuantity: 0, subtotal: 0 });
  const cartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function fetchCart() {
      if (!user) {
        if (active) setCart({ items: [], totalQuantity: 0, subtotal: 0 });
        return;
      }
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: MiniCartData };
        if (active && json.data) {
          setCart(json.data);
        }
      } catch {
        // Cart endpoint may be offline during early setup
      }
    }

    void fetchCart();
    const handler = () => void fetchCart();
    window.addEventListener("greenbasket:cart-updated", handler);
    return () => {
      active = false;
      window.removeEventListener("greenbasket:cart-updated", handler);
    };
  }, [user]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setCartOpen(false);
      }
    }
    if (cartOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [cartOpen]);

  async function removeMiniCartItem(productId: string) {
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart/items/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) return;
      const json = (await res.json()) as { data?: MiniCartData };
      if (json.data) setCart(json.data);
      window.dispatchEvent(new Event("greenbasket:cart-updated"));
      toast.success("Item removed");
    } catch {
      toast.error("Could not remove item");
    }
  }

  async function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    setCartOpen(false);
    try {
      await authClient.signOut();
      setCart({ items: [], totalQuantity: 0, subtotal: 0 });
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to log out");
    }
  }

  const dashboardHref = getDashboardPathByRole(user?.role);

  const navLinkClass = (href: string) =>
    `text-[15px] font-medium transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[4px] px-1 py-0.5 ${
      pathname === href ? "text-primary font-semibold" : "text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-xl font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[4px]"
        >
          <Leaf className="h-6 w-6" />
          <span>GreenBasket</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/shop" className={navLinkClass("/shop")}>
            Shop
          </Link>
          {user && (
            <Link href={dashboardHref} className={navLinkClass(dashboardHref)}>
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mini-Cart Popover Trigger */}
          <div ref={cartRef} className="relative">
            <button
              type="button"
              aria-label="Toggle shopping cart"
              onClick={() => {
                setCartOpen((prev) => !prev);
                setDropdownOpen(false);
              }}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-primary px-1 text-[12px] font-semibold text-primary-foreground">
                {cart.totalQuantity}
              </span>
            </button>

            {cartOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-[12px] border border-border bg-card p-4 shadow-lg sm:w-96">
                <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                  <p className="text-[15px] font-bold text-foreground">
                    Shopping Cart ({cart.totalQuantity})
                  </p>
                  <button
                    type="button"
                    aria-label="Close cart popup"
                    onClick={() => setCartOpen(false)}
                    className="rounded-[4px] p-1 text-muted-foreground hover:bg-secondary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {!user ? (
                  <div className="space-y-3 py-2 text-center">
                    <p className="text-[14px] text-muted-foreground">
                      Please log in to view your cart items.
                    </p>
                    <Link
                      href="/login?redirect=/dashboard/customer/cart"
                      onClick={() => setCartOpen(false)}
                      className={`${buttonVariants({ variant: "default" })} w-full`}
                    >
                      Login
                    </Link>
                  </div>
                ) : cart.items.length === 0 ? (
                  <div className="space-y-3 py-2 text-center">
                    <p className="text-[14px] text-muted-foreground">Your cart is empty.</p>
                    <Link
                      href="/shop"
                      onClick={() => setCartOpen(false)}
                      className={`${buttonVariants({ variant: "outline" })} w-full`}
                    >
                      Browse Shop
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                      {cart.items.map((item) => (
                        <div key={item.productId} className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-12 w-14 shrink-0 rounded-[6px] border border-border object-cover"
                            />
                            <div className="min-w-0">
                              <Link
                                href={`/products/${item.slug || item.productId}`}
                                onClick={() => setCartOpen(false)}
                                className="block truncate text-[14px] font-semibold text-foreground hover:text-primary"
                              >
                                {item.name}
                              </Link>
                              <p className="text-[13px] text-muted-foreground">
                                {item.quantity} × ৳{item.effectivePrice}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-foreground">
                              ৳{item.lineTotal}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => void removeMiniCartItem(item.productId)}
                              className="rounded-[4px] p-1 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-3 text-[15px]">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-[17px] font-bold text-foreground">
                        ৳{cart.subtotal}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/dashboard/customer/cart"
                        onClick={() => setCartOpen(false)}
                        className={`${buttonVariants({ variant: "outline" })} w-full`}
                      >
                        View Cart
                      </Link>
                      <Link
                        href="/dashboard/customer/checkout"
                        onClick={() => setCartOpen(false)}
                        className={`${buttonVariants({ variant: "default" })} w-full`}
                      >
                        Checkout
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <ThemeToggle />

          <div className="hidden items-center gap-2 md:flex">
            {isPending ? (
              <div className="h-11 w-28 animate-pulse rounded-[8px] bg-secondary" />
            ) : user ? (
              <div className="relative">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDropdownOpen((prev) => !prev);
                    setCartOpen(false);
                  }}
                  className="flex items-center gap-2"
                >
                  <UserIcon className="h-4 w-4" />
                  <span className="max-w-28 truncate">{user.name}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-[12px] border border-border bg-card p-2 shadow-lg">
                    <div className="border-b border-border px-3 py-2">
                      <p className="truncate text-[15px] font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-[14px] text-muted-foreground capitalize">
                        {user.role?.replace("_", " ") ?? "customer"}
                      </p>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={() => setDropdownOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-[8px] px-3 py-2 text-[14px] font-medium text-foreground hover:bg-secondary"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-[14px] font-medium text-destructive hover:bg-secondary"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
                  Login
                </Link>
                <Link href="/register" className={buttonVariants({ variant: "default" })}>
                  Register
                </Link>
              </>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/" onClick={() => setMobileOpen(false)} className={navLinkClass("/")}>
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/shop")}
            >
              Shop
            </Link>
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass(dashboardHref)}
                >
                  Dashboard
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="justify-start text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout ({user.name})
                </Button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={`${buttonVariants({ variant: "outline" })} flex-1`}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className={`${buttonVariants({ variant: "default" })} flex-1`}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
