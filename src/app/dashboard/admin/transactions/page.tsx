"use client";

import { CreditCard } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { publicEnv } from "@/lib/env";

interface AdminTransaction {
  _id: string;
  transactionId: string;
  amount: number;
  currency: string;
  gateway: string;
  status: string;
  createdAt: string;
  userId?: { name?: string; email?: string } | null;
  orderIds?: Array<{ orderNumber?: string }>;
}

interface RefundRequestOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  currency: string;
  refundStatus: "requested" | "refunded" | "rejected";
  userId?: { name?: string; email?: string } | null;
  storeId?: { name?: string } | null;
}

function AdminTransactionsBody() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [refunds, setRefunds] = useState<RefundRequestOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  async function refreshAll(filter: string) {
    try {
      const query = filter !== "ALL" ? `?status=${encodeURIComponent(filter)}` : "";
      const [txnRes, refRes] = await Promise.all([
        fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/transactions${query}`, {
          credentials: "include",
        }),
        fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/refunds`, {
          credentials: "include",
        }),
      ]);

      if (txnRes.ok) {
        const txnJson = (await txnRes.json()) as { data?: AdminTransaction[] };
        setTransactions(txnJson.data ?? []);
      }
      if (refRes.ok) {
        const refJson = (await refRes.json()) as { data?: RefundRequestOrder[] };
        setRefunds(refJson.data ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function fetchData() {
      const query = statusFilter !== "ALL" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      try {
        const [txnRes, refRes] = await Promise.all([
          fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/transactions${query}`, {
            credentials: "include",
          }),
          fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/refunds`, {
            credentials: "include",
          }),
        ]);
        if (active && txnRes.ok) {
          const txnJson = (await txnRes.json()) as { data?: AdminTransaction[] };
          setTransactions(txnJson.data ?? []);
        }
        if (active && refRes.ok) {
          const refJson = (await refRes.json()) as { data?: RefundRequestOrder[] };
          setRefunds(refJson.data ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchData();
    return () => {
      active = false;
    };
  }, [statusFilter]);

  async function handleRefundAction(orderId: string, action: "approve" | "reject") {
    setBusyOrderId(orderId);
    try {
      const res = await fetch(
        `${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/refunds/${orderId}/${action}`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        toast.error(json?.error?.message ?? `Could not ${action} refund`);
        return;
      }
      toast.success(
        action === "approve" ? "Stripe refund approved and processed" : "Refund request rejected",
      );
      await refreshAll(statusFilter);
    } catch {
      toast.error("Unable to process refund request");
    } finally {
      setBusyOrderId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Refund Requests Section */}
      {refunds.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-[18px] font-bold text-foreground">Refund Requests</h2>
          <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
            <table className="w-full min-w-[700px] text-left text-[14px]">
              <thead className="border-b border-border bg-background text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order #</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Store</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {refunds.map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3 font-semibold">{item.orderNumber}</td>
                    <td className="px-4 py-3">{item.userId?.name ?? "Customer"}</td>
                    <td className="px-4 py-3">{item.storeId?.name ?? "Store"}</td>
                    <td className="px-4 py-3 font-semibold">
                      {item.currency === "USD" ? "$" : "৳"}
                      {item.totalAmount}
                    </td>
                    <td className="px-4 py-3 capitalize font-semibold">{item.refundStatus}</td>
                    <td className="px-4 py-3">
                      {item.refundStatus === "requested" ? (
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={busyOrderId === item._id}
                            onClick={() => void handleRefundAction(item._id, "approve")}
                          >
                            Approve Refund
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={busyOrderId === item._id}
                            onClick={() => void handleRefundAction(item._id, "reject")}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[13px] text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transactions Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px] text-muted-foreground">
            Monitor all customer payment transactions.
          </p>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "ALL")}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
              <SelectItem value="Unpaid">Unpaid</SelectItem>
              <SelectItem value="Refunded">Refunded</SelectItem>
              <SelectItem value="Failed">Failed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />
        ) : transactions.length === 0 ? (
          <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card p-8 text-[15px] text-muted-foreground">
            <CreditCard className="h-5 w-5 text-primary" />
            <span>No payment transactions found.</span>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
            <table className="w-full min-w-[720px] text-left text-[14px]">
              <thead className="border-b border-border bg-background text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Order #</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Gateway</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((txn) => (
                  <tr key={txn._id}>
                    <td className="px-4 py-3 font-mono text-[13px] font-semibold">
                      {txn.transactionId}
                    </td>
                    <td className="px-4 py-3">
                      {(txn.orderIds ?? []).map((o) => o.orderNumber).join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3">{txn.userId?.name ?? "Customer"}</td>
                    <td className="px-4 py-3 font-semibold">
                      {txn.currency === "USD" ? "$" : "৳"}
                      {txn.amount}
                    </td>
                    <td className="px-4 py-3">{txn.gateway}</td>
                    <td className="px-4 py-3 font-semibold">{txn.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminTransactionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Manage Transactions & Refunds">
          <AdminTransactionsBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
