"use client";

import {
  CreditCard,
  Home,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { authClient, SessionUser, UserRole } from "@/lib/auth-client";
import { publicEnv } from "@/lib/env";

interface NavItem {
  label: string;
  href: string;
  icon: "overview" | "managers" | "categories" | "transactions" | "settings" | "store" | "add" | "orders" | "messages" | "cart" | "profile";
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: "overview" },
    { label: "Store Managers", href: "/dashboard/admin/managers", icon: "managers" },
    { label: "Categories", href: "/dashboard/admin/categories", icon: "categories" },
    { label: "All Orders", href: "/dashboard/admin/orders", icon: "orders" },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: "transactions" },
    { label: "Messages", href: "/dashboard/admin/messages", icon: "messages" },
    { label: "Platform Settings", href: "/dashboard/admin/settings", icon: "settings" },
    { label: "Admin Profile", href: "/dashboard/admin/profile", icon: "profile" },
  ],
  store_manager: [
    { label: "Overview", href: "/dashboard/manager", icon: "overview" },
    { label: "My Store", href: "/dashboard/manager/store", icon: "store" },
    { label: "Add Product", href: "/dashboard/manager/add-product", icon: "add" },
    { label: "Manage Orders", href: "/dashboard/manager/orders", icon: "orders" },
    { label: "Messages", href: "/dashboard/manager/messages", icon: "messages" },
    { label: "Manager Profile", href: "/dashboard/manager/profile", icon: "profile" },
  ],
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: "overview" },
    { label: "My Cart", href: "/dashboard/customer/cart", icon: "cart" },
    { label: "My Orders", href: "/dashboard/customer/orders", icon: "orders" },
    { label: "Profile", href: "/dashboard/customer/profile", icon: "profile" },
  ],
};

function renderNavIcon(icon: NavItem["icon"]) {
  switch (icon) {
    case "overview":
      return <LayoutDashboard className="h-4 w-4" />;
    case "managers":
      return <Users className="h-4 w-4" />;
    case "categories":
      return <Tag className="h-4 w-4" />;
    case "transactions":
      return <CreditCard className="h-4 w-4" />;
    case "settings":
      return <Settings className="h-4 w-4" />;
    case "store":
      return <Store className="h-4 w-4" />;
    case "add":
      return <PlusCircle className="h-4 w-4" />;
    case "orders":
      return <Package className="h-4 w-4" />;
    case "messages":
      return <MessageSquare className="h-4 w-4" />;
    case "cart":
      return <ShoppingCart className="h-4 w-4" />;
    case "profile":
      return <User className="h-4 w-4" />;
  }
}

export function DashboardShell({
  role,
  title,
  children,
}: {
  role: UserRole;
  title: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = (session?.user ?? null) as SessionUser | null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const links = ROLE_NAV[role];

  useEffect(() => {
    if (role !== "admin" && role !== "store_manager") return;
    let active = true;

    async function fetchUnread() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/messages/unread-count`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: { count?: number } };
        if (active) setUnreadCount(json.data?.count ?? 0);
      } catch {
        // Ignore transient network errors for badge polling
      }
    }

    void fetchUnread();
    const onMessagesRead = () => void fetchUnread();
    window.addEventListener("greenbasket:messages-read", onMessagesRead);
    const interval = setInterval(() => void fetchUnread(), 30_000);

    return () => {
      active = false;
      window.removeEventListener("greenbasket:messages-read", onMessagesRead);
      clearInterval(interval);
    };
  }, [role, pathname]);

  async function handleLogout() {
    try {
      await authClient.signOut();
      toast.success("Logged out");
      router.push("/");
    } catch {
      toast.error("Failed to log out");
    }
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop 240px Sidebar */}
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold text-primary"
          >
            <Leaf className="h-5 w-5" />
            <span>GreenBasket</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {links.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[14px] font-medium transition-colors ${
                  active
                    ? "bg-secondary font-semibold text-primary"
                    : "text-foreground hover:bg-secondary/60"
                }`}
              >
                {renderNavIcon(item.icon)}
                <span>{item.label}</span>
                {item.icon === "messages" && unreadCount > 0 && (
                  <span className="ml-auto inline-flex min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="mt-4 border-t border-border pt-4 space-y-1">
            {user?.role === "admin" && role !== "admin" && (
              <Link
                href="/dashboard/admin"
                className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] font-semibold text-primary hover:bg-secondary/60"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Admin Dashboard</span>
              </Link>
            )}
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <Link
              href="/shop"
              className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Shop</span>
            </Link>
          </div>
        </nav>

        <div className="border-t border-border p-4">
          <div className="mb-3">
            <p className="truncate text-[14px] font-semibold text-foreground">
              {user?.name ?? "User"}
            </p>
            <p className="truncate text-[12px] text-muted-foreground capitalize">
              {(user?.role ?? role).replace("_", " ")}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleLogout}
            className="w-full justify-start text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Toggle dashboard menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
            <h1 className="text-[18px] font-bold text-foreground sm:text-[22px]">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
          </div>
        </header>

        {/* Mobile Sheet Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-border bg-card p-3 lg:hidden">
            <nav className="space-y-1">
              {links.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[14px] font-medium ${
                      active
                        ? "bg-secondary font-semibold text-primary"
                        : "text-foreground hover:bg-secondary/60"
                    }`}
                  >
                    {renderNavIcon(item.icon)}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <div className="flex gap-2 pt-2">
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-[8px] border border-border px-3 py-2 text-center text-[14px] font-medium"
                >
                  Shop
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="flex-1 text-destructive"
                >
                  Logout
                </Button>
              </div>
            </nav>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
