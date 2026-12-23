"use client";

import { Loader2 } from "lucide-react";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { publicEnv } from "@/lib/env";

function AdminSettingsBody() {
  const [currency, setCurrency] = useState<"BDT" | "USD">("BDT");
  const [deliveryFee, setDeliveryFee] = useState("60");
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState("1000");
  const [lowStockThreshold, setLowStockThreshold] = useState("10");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/settings`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          data?: {
            currency?: "BDT" | "USD";
            deliveryFee?: number;
            freeDeliveryThreshold?: number;
            lowStockThreshold?: number;
          };
        };
        if (active && json.data) {
          setCurrency(json.data.currency ?? "BDT");
          setDeliveryFee(String(json.data.deliveryFee ?? 60));
          setFreeDeliveryThreshold(String(json.data.freeDeliveryThreshold ?? 1000));
          setLowStockThreshold(String(json.data.lowStockThreshold ?? 10));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currency,
          deliveryFee: Number(deliveryFee),
          freeDeliveryThreshold: Number(freeDeliveryThreshold),
          lowStockThreshold: Number(lowStockThreshold),
        }),
      });
      if (!res.ok) {
        toast.error("Failed to save platform settings");
        return;
      }
      toast.success("Platform settings updated");
    } catch {
      toast.error("Unable to save settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-5 rounded-[12px] border border-border bg-card p-6"
    >
      <div className="space-y-1.5">
        <Label htmlFor="settings-currency">Platform Currency</Label>
        <Select
          value={currency}
          onValueChange={(v) => setCurrency((v as "BDT" | "USD") ?? "BDT")}
        >
          <SelectTrigger id="settings-currency" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="BDT">BDT (৳) — Bangladeshi Taka</SelectItem>
            <SelectItem value="USD">USD ($) — US Dollar</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="settings-fee">Flat Delivery Fee</Label>
        <Input
          id="settings-fee"
          type="number"
          min={0}
          required
          value={deliveryFee}
          onChange={(e) => setDeliveryFee(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="settings-free">Free Delivery Order Threshold</Label>
        <Input
          id="settings-free"
          type="number"
          min={0}
          required
          value={freeDeliveryThreshold}
          onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="settings-low-stock">Low Stock Alert Threshold</Label>
        <Input
          id="settings-low-stock"
          type="number"
          min={1}
          required
          value={lowStockThreshold}
          onChange={(e) => setLowStockThreshold(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={saving}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save Platform Settings
      </Button>
    </form>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Platform Settings">
          <AdminSettingsBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
