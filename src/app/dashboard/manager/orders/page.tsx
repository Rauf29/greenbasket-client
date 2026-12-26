"use client";

import { Package } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  formatOrderDateTime,
  OrderStatusEvent,
  OrderStatusTimeline,
} from "@/components/order-timeline";
import { ProtectedRoute } from "@/components/protected-route";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { publicEnv } from "@/lib/env";

interface ManagerOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  statusHistory?: OrderStatusEvent[];
  createdAt: string;
  updatedAt?: string;
  userId?: { name?: string; email?: string } | null;
  deliveryAddress?: { name?: string; phone?: string; address?: string };
  items?: Array<{ name: string; quantity: number }>;
}

const MANAGER_STATUS_OPTIONS = [
  "confirmed",
  "processing",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

function ManagerOrdersBody() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/orders`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: ManagerOrder[] };
        if (active) setOrders(json.data ?? []);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(orderId: string, nextStatus: string) {
    try {
      const res = await fetch(
        `${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ orderStatus: nextStatus }),
        },
      );
      const json = (await res.json().catch(() => null)) as {
        data?: ManagerOrder;
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Status transition not allowed");
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId
            ? {
                ...o,
                orderStatus: json?.data?.orderStatus ?? nextStatus,
                paymentStatus: json?.data?.paymentStatus ?? o.paymentStatus,
                statusHistory: json?.data?.statusHistory ?? o.statusHistory,
              }
            : o,
        ),
      );
      toast.success(`Order updated to ${nextStatus.replace(/_/g, " ")}`);
    } catch {
      toast.error("Failed to update order status");
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  if (orders.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card p-8 text-[15px] text-muted-foreground">
        <Package className="h-5 w-5 text-primary" />
        <span>No incoming orders for your store yet.</span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
      <table className="w-full min-w-[780px] text-left text-[14px]">
        <thead className="border-b border-border bg-background text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-semibold">Order #</th>
            <th className="px-4 py-3 font-semibold">Customer &amp; Delivery</th>
            <th className="px-4 py-3 font-semibold">Placed At</th>
            <th className="px-4 py-3 font-semibold">Total</th>
            <th className="px-4 py-3 font-semibold">Payment</th>
            <th className="px-4 py-3 font-semibold">Order Status</th>
            <th className="px-4 py-3 font-semibold">Update</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => (
            <tr key={order._id}>
              <td className="px-4 py-3">
                <div className="font-semibold">{order.orderNumber}</div>
                {order.items && order.items.length > 0 && (
                  <div className="mt-0.5 text-[12px] text-muted-foreground">
                    {order.items.map((it) => `${it.name} ×${it.quantity}`).join(", ")}
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                <div className="font-medium">
                  {order.deliveryAddress?.name ?? order.userId?.name ?? "Customer"}
                </div>
                {order.deliveryAddress?.phone && (
                  <div className="text-[12px] text-muted-foreground">
                    {order.deliveryAddress.phone}
                  </div>
                )}
                {order.deliveryAddress?.address && (
                  <div className="max-w-[220px] text-[12px] text-muted-foreground">
                    {order.deliveryAddress.address}
                  </div>
                )}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {formatOrderDateTime(order.createdAt)}
              </td>
              <td className="px-4 py-3 font-semibold">৳{order.totalAmount}</td>
              <td className="px-4 py-3">{order.paymentStatus}</td>
              <td className="px-4 py-3">
                <OrderStatusTimeline
                  currentStatus={order.orderStatus}
                  history={order.statusHistory}
                  fallbackUpdatedAt={order.updatedAt}
                />
              </td>
              <td className="px-4 py-3">
                <Select
                  value={order.orderStatus}
                  onValueChange={(val) => {
                    if (val && val !== order.orderStatus) {
                      void handleStatusChange(order._id, val);
                    }
                  }}
                >
                  <SelectTrigger className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={order.orderStatus}>
                      {order.orderStatus.replace(/_/g, " ")}
                    </SelectItem>
                    {MANAGER_STATUS_OPTIONS.filter((s) => s !== order.orderStatus).map((s) => (
                      <SelectItem key={s} value={s}>
                        {s.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ManagerOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["store_manager"]}>
        <DashboardShell role="store_manager" title="Manage Orders">
          <ManagerOrdersBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
