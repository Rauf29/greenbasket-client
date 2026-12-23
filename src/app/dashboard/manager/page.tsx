"use client";

import { AlertCircle } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProtectedRoute } from "@/components/protected-route";
import { publicEnv } from "@/lib/env";

interface ManagerOverviewData {
  store: { name: string; address: string };
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
  ordersByStatus: Array<{ status: string; count: number }>;
}

function ManagerOverviewBody() {
  const [data, setData] = useState<ManagerOverviewData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/overview`, {
          credentials: "include",
        });
        const json = (await res.json().catch(() => null)) as {
          data?: ManagerOverviewData;
          error?: { message?: string };
        } | null;

        if (!res.ok) {
          if (active) setErrorMsg(json?.error?.message ?? "Could not load store overview.");
          return;
        }
        if (active && json?.data) setData(json.data);
      } catch {
        if (active) setErrorMsg("Unable to reach server.");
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

  if (errorMsg || !data) {
    return (
      <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card p-6 text-[15px] text-muted-foreground">
        <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
        <span>{errorMsg ?? "Store data unavailable."}</span>
      </div>
    );
  }

  const cards = [
    { label: "Total Products", value: data.totalProducts },
    { label: "Available Products", value: data.availableProducts },
    { label: "Low Stock Products", value: data.lowStockProducts },
    { label: "Out of Stock Products", value: data.outOfStockProducts },
    { label: "Total Orders", value: data.totalOrders },
    { label: "Pending Orders", value: data.pendingOrders },
    { label: "Completed Orders", value: data.completedOrders },
    { label: "Total Sales", value: `৳${data.totalSales}` },
  ];

  const maxStatusCount = Math.max(1, ...data.ordersByStatus.map((s) => s.count));

  return (
    <div className="space-y-8">
      <div className="rounded-[12px] border border-border bg-card p-5">
        <p className="text-[13px] font-semibold uppercase text-primary">Assigned Store</p>
        <h2 className="mt-1 text-[20px] font-bold text-foreground">{data.store.name}</h2>
        <p className="text-[14px] text-muted-foreground">{data.store.address}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-[12px] border border-border bg-card p-5">
            <p className="text-[14px] text-muted-foreground">{card.label}</p>
            <p className="mt-2 text-[28px] font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[12px] border border-border bg-card p-6">
        <h3 className="mb-4 text-[18px] font-bold text-foreground">Store Order Status Chart</h3>
        {data.ordersByStatus.length === 0 ? (
          <p className="text-[14px] text-muted-foreground">No store orders recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {data.ordersByStatus.map((row) => (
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

export default function ManagerOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["store_manager"]}>
        <DashboardShell role="store_manager" title="Store Manager Overview">
          <ManagerOverviewBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
