"use client";

import {
  ChevronDown,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  ShoppingCart,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient, getDashboardPathByRole, SessionUser } from "@/lib/auth-client";
import { publicEnv } from "@/lib/env";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = (session?.user ?? null) as SessionUser | null;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchCartCount() {
      if (!user) {
        if (active) setCartCount(0);
        return;
      }
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/cart`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: { totalQuantity?: number } };
        if (active && typeof json.data?.totalQuantity === "number") {
          setCartCount(json.data.totalQuantity);
        }
      } catch {
        // Cart endpoint may be offline during early setup
      }
    }

    void fetchCartCount();
    const handler = () => void fetchCartCount();
    window.addEventListener("greenbasket:cart-updated", handler);
    return () => {
      active = false;
      window.removeEventListener("greenbasket:cart-updated", handler);
    };
  }, [user]);

  async function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    try {
      await authClient.signOut();
      setCartCount(0);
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
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href={user ? "/dashboard/customer/cart" : "/login?redirect=/dashboard/customer/cart"}
            aria-label="Shopping cart"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-primary px-1 text-[12px] font-semibold text-primary-foreground">
              {cartCount}
            </span>
          </Link>

          <ThemeToggle />

          {isPending ? (
            <div className="h-11 w-28 animate-pulse rounded-[8px] bg-secondary" />
          ) : user ? (
            <div className="relative">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2"
              >
                <UserIcon className="h-4 w-4" />
                <span className="max-w-28 truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4" />
              </Button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-[12px] border border-border bg-card p-2 shadow-lg">
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-[15px] font-semibold text-foreground">{user.name}</p>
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
            <div className="flex items-center gap-2">
              <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
                Login
              </Link>
              <Link href="/register" className={buttonVariants({ variant: "default" })}>
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href={user ? "/dashboard/customer/cart" : "/login?redirect=/dashboard/customer/cart"}
            aria-label="Shopping cart"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-border bg-card text-foreground"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-primary px-1 text-[12px] font-semibold text-primary-foreground">
              {cartCount}
            </span>
          </Link>
          <ThemeToggle />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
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
