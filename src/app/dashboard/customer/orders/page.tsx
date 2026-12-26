"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  formatOrderDateTime,
  OrderStatusEvent,
  OrderStatusTimeline,
} from "@/components/order-timeline";
import { ProtectedRoute } from "@/components/protected-route";
import { Button, buttonVariants } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";

interface CustomerOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  refundStatus?: string;
  orderStatus: string;
  statusHistory?: OrderStatusEvent[];
  createdAt: string;
  updatedAt?: string;
  storeId?: { name?: string } | null;
  deliveryAddress?: { name?: string; phone?: string; address?: string };
}

function CustomerOrdersBody() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/orders/my`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: CustomerOrder[] };
        if (active) setOrders(json.data ?? []);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadOrders();
    return () => {
      active = false;
    };
  }, []);

  async function handleCancel(orderId: string) {
    setCancellingId(orderId);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/orders/${orderId}/cancel`, {
        method: "PATCH",
        credentials: "include",
      });
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Could not cancel order");
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId
            ? {
                ...o,
                orderStatus: "cancelled",
                refundStatus:
                  o.paymentMethod === "STRIPE" && o.paymentStatus === "Paid"
                    ? "requested"
                    : o.refundStatus,
              }
            : o,
        ),
      );
      toast.success("Order cancelled and stock restored");
    } catch {
      toast.error("Unable to cancel order");
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
          <Package className="h-5 w-5 text-primary" />
          <span>No orders have been placed yet.</span>
        </div>
        <Link href="/shop" className={buttonVariants({ variant: "default" })}>
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
      <table className="w-full min-w-[720px] text-left text-[14px]">
        <thead className="border-b border-border bg-background text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-semibold">Order #</th>
            <th className="px-4 py-3 font-semibold">Store</th>
            <th className="px-4 py-3 font-semibold">Placed At</th>
            <th className="px-4 py-3 font-semibold">Amount</th>
            <th className="px-4 py-3 font-semibold">Payment</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => {
            const canCancel =
              order.orderStatus === "pending" || order.orderStatus === "confirmed";
            return (
              <tr key={order._id}>
                <td className="px-4 py-3 font-semibold">{order.orderNumber}</td>
                <td className="px-4 py-3">
                  <div>{order.storeId?.name ?? "Store"}</div>
                  {order.deliveryAddress?.address && (
                    <div className="max-w-[200px] text-[12px] text-muted-foreground">
                      Deliver to: {order.deliveryAddress.address}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatOrderDateTime(order.createdAt)}
                </td>
                <td className="px-4 py-3 font-semibold">৳{order.totalAmount}</td>
                <td className="px-4 py-3">
                  <div>
                    {order.paymentStatus} ({order.paymentMethod})
                  </div>
                  {order.refundStatus && order.refundStatus !== "none" && (
                    <span className="mt-1 inline-block rounded-[4px] bg-secondary px-2 py-0.5 text-[12px] font-semibold capitalize text-primary">
                      Refund: {order.refundStatus}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <OrderStatusTimeline
                    currentStatus={order.orderStatus}
                    history={order.statusHistory}
                    fallbackUpdatedAt={order.updatedAt}
                  />
                </td>
                <td className="px-4 py-3">
                  {canCancel ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={cancellingId === order._id}
                      onClick={() => void handleCancel(order._id)}
                    >
                      {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                    </Button>
                  ) : (
                    <span className="text-[13px] text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function CustomerOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute>
        <DashboardShell role="customer" title="My Orders">
          <CustomerOrdersBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
