"use client";

import { Users } from "lucide-react";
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

interface StoreManagerItem {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
  assignedStoreId?: { _id: string; name: string } | null;
}

function AdminManagersBody() {
  const [managers, setManagers] = useState<StoreManagerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [storeName, setStoreName] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [storePhone, setStorePhone] = useState("");
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [creatingStore, setCreatingStore] = useState(false);

  async function refreshManagers() {
    const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/managers`, {
      credentials: "include",
    });
    if (!res.ok) return;
    const json = (await res.json()) as { data?: StoreManagerItem[] };
    setManagers(json.data ?? []);
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/managers`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: StoreManagerItem[] };
        if (active) setManagers(json.data ?? []);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function toggleStatus(manager: StoreManagerItem) {
    setBusyId(manager._id);
    try {
      const res = await fetch(
        `${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/managers/${manager._id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ isActive: !manager.isActive }),
        },
      );
      if (!res.ok) {
        toast.error("Failed to update manager status");
        return;
      }
      setManagers((prev) =>
        prev.map((m) => (m._id === manager._id ? { ...m, isActive: !manager.isActive } : m)),
      );
      toast.success(
        `${manager.name} is now ${!manager.isActive ? "Active" : "Deactivated"}`,
      );
    } catch {
      toast.error("Unable to update status");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateStore(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreatingStore(true);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/admin/stores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: storeName.trim(),
          address: storeAddress.trim(),
          phone: storePhone.trim() || undefined,
          managerId: selectedManagerId || undefined,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Could not create store");
        return;
      }
      toast.success("Store created and assigned!");
      setStoreName("");
      setStoreAddress("");
      setStorePhone("");
      setSelectedManagerId("");
      await refreshManagers();
    } catch {
      toast.error("Unable to create store");
    } finally {
      setCreatingStore(false);
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  return (
    <div className="space-y-8">
      {/* Create & Assign Store */}
      <form
        onSubmit={handleCreateStore}
        className="space-y-4 rounded-[12px] border border-border bg-card p-6"
      >
        <h2 className="text-[18px] font-bold text-foreground">Create & Assign Store</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="store-name">Store Name</Label>
            <Input
              id="store-name"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Uttara Fresh Mart"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="store-address">Address</Label>
            <Input
              id="store-address"
              required
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              placeholder="Sector 7, Uttara, Dhaka"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="store-phone">Phone</Label>
            <Input
              id="store-phone"
              value={storePhone}
              onChange={(e) => setStorePhone(e.target.value)}
              placeholder="+88017..."
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="assign-manager">Assign Manager</Label>
            <Select value={selectedManagerId} onValueChange={(v) => setSelectedManagerId(v ?? "")}>
              <SelectTrigger id="assign-manager" className="w-full">
                <SelectValue placeholder="Optional manager" />
              </SelectTrigger>
              <SelectContent>
                {managers.map((m) => (
                  <SelectItem key={m._id} value={m._id}>
                    {m.name} ({m.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" disabled={creatingStore}>
          {creatingStore ? "Creating..." : "Create Store"}
        </Button>
      </form>

      {/* Managers Table */}
      {managers.length === 0 ? (
        <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card p-8 text-[15px] text-muted-foreground">
          <Users className="h-5 w-5 text-primary" />
          <span>No store managers registered yet.</span>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
          <table className="w-full min-w-[680px] text-left text-[14px]">
            <thead className="border-b border-border bg-background text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Assigned Store</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {managers.map((m) => (
                <tr key={m._id}>
                  <td className="px-4 py-3 font-semibold">{m.name}</td>
                  <td className="px-4 py-3">{m.email}</td>
                  <td className="px-4 py-3">{m.assignedStoreId?.name ?? "Unassigned"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-[4px] px-2 py-0.5 text-[12px] font-semibold ${
                        m.isActive
                          ? "bg-secondary text-primary"
                          : "bg-destructive/15 text-destructive"
                      }`}
                    >
                      {m.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      type="button"
                      variant={m.isActive ? "destructive" : "default"}
                      size="sm"
                      disabled={busyId === m._id}
                      onClick={() => void toggleStatus(m)}
                    >
                      {m.isActive ? "Deactivate" : "Activate"}
                    </Button>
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

export default function AdminManagersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Manage Store Managers">
          <AdminManagersBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
