"use client";

import { Package } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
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

interface AdminOrderRow {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  refundStatus?: "none" | "requested" | "refunded" | "rejected";
  orderStatus: string;
  statusHistory?: OrderStatusEvent[];
  createdAt: string;
  updatedAt?: string;
  items: Array<{ name: string; quantity: number }>;
  deliveryAddress?: { name?: string; phone?: string; address?: string };
  userId?: { name?: string; email?: string } | null;
  storeId?: { name?: string } | null;
}

function formatStatus(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function AdminOrdersBody() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      const query = statusFilter !== "ALL" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/orders${query}`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: AdminOrderRow[] };
        if (active) setOrders(json.data ?? []);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadOrders();
    return () => {
      active = false;
    };
  }, [statusFilter]);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px] text-muted-foreground">
          Showing {orders.length} orders across all stores.
        </p>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setLoading(true);
            setStatusFilter(value ?? "ALL");
          }}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {orders.length === 0 ? (
        <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card p-8 text-[15px] text-muted-foreground">
          <Package className="h-5 w-5 text-primary" />
          <span>No orders match the selected status.</span>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
          <table className="w-full min-w-[780px] text-left text-[14px]">
            <thead className="border-b border-border bg-background text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Order #</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Store</th>
                <th className="px-4 py-3 font-semibold">Items</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{order.orderNumber}</div>
                    <div className="text-[12px] text-muted-foreground">
                      {formatOrderDateTime(order.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{order.deliveryAddress?.name ?? order.userId?.name ?? "Customer"}</div>
                    <div className="text-[12px] text-muted-foreground">
                      {order.deliveryAddress?.phone ?? order.userId?.email}
                    </div>
                    {order.deliveryAddress?.address && (
                      <div className="max-w-[220px] text-[12px] text-muted-foreground">
                        {order.deliveryAddress.address}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">{order.storeId?.name ?? "Store"}</td>
                  <td className="px-4 py-3">{order.items.length} item(s)</td>
                  <td className="px-4 py-3 font-semibold">৳{order.totalAmount}</td>
                  <td className="px-4 py-3">
                    <div>
                      {order.paymentStatus} ({order.paymentMethod})
                    </div>
                    {order.refundStatus && order.refundStatus !== "none" && (
                      <div className="mt-1 inline-block rounded-[4px] bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                        Refund: {formatStatus(order.refundStatus)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusTimeline
                      currentStatus={order.orderStatus}
                      history={order.statusHistory}
                      fallbackUpdatedAt={order.updatedAt}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="All Orders">
          <AdminOrdersBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
