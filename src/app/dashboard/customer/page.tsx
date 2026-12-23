"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProtectedRoute } from "@/components/protected-route";
import { buttonVariants } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";

interface RecentOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  storeId?: { name?: string } | null;
}

interface CustomerOverviewData {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  recentOrders: RecentOrder[];
}

function CustomerOverviewBody() {
  const [data, setData] = useState<CustomerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadOverview() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/orders/customer-overview`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: CustomerOverviewData };
        if (active && json.data) setData(json.data);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadOverview();
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { label: "Total Orders", value: data?.totalOrders ?? 0 },
    { label: "Pending Orders", value: data?.pendingOrders ?? 0 },
    { label: "Completed Orders", value: data?.completedOrders ?? 0 },
    { label: "Cancelled Orders", value: data?.cancelledOrders ?? 0 },
  ];

  const maxCount = Math.max(1, ...stats.map((s) => s.value));

  return (
    <div className="space-y-8">
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-[12px] border border-border bg-card" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[12px] border border-border bg-card p-5"
              >
                <p className="text-[14px] text-muted-foreground">{stat.label}</p>
                <p className="mt-2 text-[28px] font-bold text-foreground">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Simple Order Breakdown Chart */}
          <div className="rounded-[12px] border border-border bg-card p-6">
            <h2 className="mb-4 text-[18px] font-bold text-foreground">Order Activity</h2>
            <div className="space-y-3">
              {stats.map((stat) => (
                <div key={stat.label} className="space-y-1">
                  <div className="flex justify-between text-[13px] text-muted-foreground">
                    <span>{stat.label}</span>
                    <span className="font-semibold text-foreground">{stat.value}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.round((stat.value / maxCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold text-foreground">Recent Orders</h2>
              <Link
                href="/dashboard/customer/orders"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View All Orders
              </Link>
            </div>

            {!data || data.recentOrders.length === 0 ? (
              <div className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
                  <Package className="h-5 w-5 text-primary" />
                  <span>No orders have been placed yet.</span>
                </div>
                <Link href="/shop" className={buttonVariants({ variant: "default" })}>
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
                <table className="w-full min-w-[600px] text-left text-[14px]">
                  <thead className="border-b border-border bg-background text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Order #</th>
                      <th className="px-4 py-3 font-semibold">Store</th>
                      <th className="px-4 py-3 font-semibold">Total</th>
                      <th className="px-4 py-3 font-semibold">Payment</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td className="px-4 py-3 font-semibold">{order.orderNumber}</td>
                        <td className="px-4 py-3">{order.storeId?.name ?? "Store"}</td>
                        <td className="px-4 py-3 font-semibold">৳{order.totalAmount}</td>
                        <td className="px-4 py-3">{order.paymentStatus}</td>
                        <td className="px-4 py-3 capitalize">
                          {order.orderStatus.replace(/_/g, " ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function CustomerOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute>
        <DashboardShell role="customer" title="Customer Overview">
          <CustomerOverviewBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
