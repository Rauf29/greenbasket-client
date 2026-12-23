"use client";

import { CreditCard } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProtectedRoute } from "@/components/protected-route";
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

function AdminTransactionsBody() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const query = statusFilter !== "ALL" ? `?status=${encodeURIComponent(statusFilter)}` : "";
        const res = await fetch(
          `${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/transactions${query}`,
          { credentials: "include" },
        );
        if (!res.ok) return;
        const json = (await res.json()) as { data?: AdminTransaction[] };
        if (active) setTransactions(json.data ?? []);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [statusFilter]);

  return (
    <div className="space-y-6">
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
  );
}

export default function AdminTransactionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Manage Transactions">
          <AdminTransactionsBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
