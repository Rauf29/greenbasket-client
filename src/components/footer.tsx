"use client";

import { Leaf, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { authClient, getDashboardPathByRole, SessionUser } from "@/lib/auth-client";

function XLogoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const dashboardPath = getDashboardPathByRole(user?.role);

  return (
    <footer className="mt-auto border-t border-border bg-card text-card-foreground">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-xl font-bold text-primary"
            >
              <Leaf className="h-6 w-6" />
              <span>GreenBasket</span>
            </Link>
            <p className="max-w-[32ch] text-[14px] leading-[1.5] text-muted-foreground">
              Fresh groceries from neighborhood stores delivered straight to your home.
            </p>
            <div className="pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow GreenBasket on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <XLogoIcon />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-foreground">Marketplace</h3>
            <ul className="mt-3 space-y-2 text-[14px] text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-primary">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/shop?discounted=true" className="hover:text-primary">
                  Special Offers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-foreground">Account</h3>
            <ul className="mt-3 space-y-2 text-[14px] text-muted-foreground">
              {user ? (
                <>
                  <li>
                    <Link href={dashboardPath} className="hover:text-primary">
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href={`${dashboardPath}/profile`} className="hover:text-primary">
                      Profile
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link href="/login" className="hover:text-primary">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="hover:text-primary">
                      Register
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link href="/dashboard/customer/cart" className="hover:text-primary">
                  My Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-foreground">Contact</h3>
            <ul className="mt-3 space-y-2.5 text-[14px] text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Dhaka, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <span>support@greenbasket.local</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-[14px] text-muted-foreground">
          © 2026 GreenBasket. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
