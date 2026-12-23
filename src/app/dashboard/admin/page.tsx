"use client";

import { Suspense, useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProtectedRoute } from "@/components/protected-route";
import { publicEnv } from "@/lib/env";

interface AdminOverviewData {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  ordersByStatus: Array<{ status: string; count: number }>;
}

function AdminOverviewBody() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/overview`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: AdminOverviewData };
        if (active && json.data) setData(json.data);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="h-28 animate-pulse rounded-[12px] border border-border bg-card" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: "Total Customers", value: data?.totalCustomers ?? 0 },
    { label: "Total Store Managers", value: data?.totalStoreManagers ?? 0 },
    { label: "Total Stores", value: data?.totalStores ?? 0 },
    { label: "Total Products", value: data?.totalProducts ?? 0 },
    { label: "Total Orders", value: data?.totalOrders ?? 0 },
    { label: "Pending Orders", value: data?.pendingOrders ?? 0 },
    { label: "Delivered Orders", value: data?.deliveredOrders ?? 0 },
    { label: "Total Revenue", value: `৳${data?.totalRevenue ?? 0}` },
  ];

  const statusRows = data?.ordersByStatus ?? [];
  const maxStatusCount = Math.max(1, ...statusRows.map((s) => s.count));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-[12px] border border-border bg-card p-5">
            <p className="text-[14px] text-muted-foreground">{card.label}</p>
            <p className="mt-2 text-[28px] font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[12px] border border-border bg-card p-6">
        <h2 className="mb-4 text-[18px] font-bold text-foreground">Platform Order Breakdown</h2>
        {statusRows.length === 0 ? (
          <p className="text-[14px] text-muted-foreground">No orders placed on the platform yet.</p>
        ) : (
          <div className="space-y-3">
            {statusRows.map((row) => (
              <div key={row.status} className="space-y-1">
                <div className="flex justify-between text-[13px]">
                  <span className="capitalize text-muted-foreground">
                    {row.status.replace(/_/g, " ")}
                  </span>
                  <span className="font-semibold text-foreground">{row.count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round((row.count / maxStatusCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Admin Overview">
          <AdminOverviewBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
