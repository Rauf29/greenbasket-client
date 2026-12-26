"use client";

import { Pencil, Store, Trash2 } from "lucide-react";
import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { ImagePreview } from "@/components/image-preview";
import { ProtectedRoute } from "@/components/protected-route";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicEnv } from "@/lib/env";

interface ManagerProduct {
  _id: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  isAvailable: boolean;
  categoryId?: { _id: string; name: string } | null;
}

function ManagerStoreBody() {
  const [products, setProducts] = useState<ManagerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ManagerProduct | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editDiscount, setEditDiscount] = useState("");
  const [editStock, setEditStock] = useState("");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function refreshProducts() {
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/products`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const json = (await res.json()) as { data?: ManagerProduct[] };
      setProducts(json.data ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/products`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: ManagerProduct[] };
        if (active) setProducts(json.data ?? []);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  function startEdit(product: ManagerProduct) {
    setEditing(product);
    setEditPrice(String(product.price));
    setEditDiscount(product.discountPrice ? String(product.discountPrice) : "");
    setEditStock(String(product.stock));
    setEditImageFile(null);
  }

  async function handleSaveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("price", editPrice);
      formData.append("discountPrice", editDiscount || "");
      formData.append("stock", editStock);
      if (editImageFile) {
        formData.append("imageFile", editImageFile);
      }

      const res = await fetch(
        `${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/products/${editing._id}`,
        {
          method: "PATCH",
          credentials: "include",
          body: formData,
        },
      );
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Failed to update product");
        return;
      }
      toast.success("Product updated");
      setEditing(null);
      await refreshProducts();
    } catch {
      toast.error("Unable to update product");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId: string) {
    try {
      const res = await fetch(
        `${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/products/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      if (!res.ok) {
        toast.error("Failed to delete product");
        return;
      }
      toast.success("Product deleted");
      await refreshProducts();
    } catch {
      toast.error("Unable to delete product");
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px] text-muted-foreground">
          Showing {products.length} products in your assigned store.
        </p>
        <Link href="/dashboard/manager/add-product" className={buttonVariants({ variant: "default" })}>
          Add Product
        </Link>
      </div>

      {editing && (
        <form
          onSubmit={handleSaveEdit}
          className="space-y-4 rounded-[12px] border border-primary bg-card p-5"
        >
          <h3 className="text-[17px] font-bold text-foreground">Editing: {editing.name}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-price">Regular Price (৳)</Label>
              <Input
                id="edit-price"
                type="number"
                required
                min={0}
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-discount">Discount Price (৳)</Label>
              <Input
                id="edit-discount"
                type="number"
                min={0}
                value={editDiscount}
                onChange={(e) => setEditDiscount(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-stock">Stock Quantity</Label>
              <Input
                id="edit-stock"
                type="number"
                required
                min={0}
                value={editStock}
                onChange={(e) => setEditStock(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-image">New Image (Cloudinary)</Label>
              <Input
                id="edit-image"
                type="file"
                accept="image/*"
                onChange={(e) => setEditImageFile(e.target.files?.[0] ?? null)}
              />
              <ImagePreview
                file={editImageFile}
                url={editing.image}
                alt={editing.name}
                shape="landscape"
                onClearFile={() => setEditImageFile(null)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {products.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-[15px] text-muted-foreground">
            <Store className="h-5 w-5 text-primary" />
            <span>No products in your store yet.</span>
          </div>
          <Link href="/dashboard/manager/add-product" className={buttonVariants({ variant: "default" })}>
            Add First Product
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead className="border-b border-border bg-background text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Unit</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((product) => (
                <tr key={product._id}>
                  <td className="px-4 py-3 font-semibold">{product.name}</td>
                  <td className="px-4 py-3">{product.categoryId?.name ?? "Grocery"}</td>
                  <td className="px-4 py-3">{product.unit}</td>
                  <td className="px-4 py-3">
                    {product.discountPrice ? (
                      <span>
                        <strong>৳{product.discountPrice}</strong>{" "}
                        <span className="text-muted-foreground line-through">৳{product.price}</span>
                      </span>
                    ) : (
                      <span>৳{product.price}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(product)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => void handleDelete(product._id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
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

export default function ManagerStorePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["store_manager"]}>
        <DashboardShell role="store_manager" title="My Store Products">
          <ManagerStoreBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
