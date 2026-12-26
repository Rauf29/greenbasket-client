"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { ImagePreview } from "@/components/image-preview";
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

interface CategoryOption {
  _id: string;
  name: string;
}

function AddProductBody() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [storeName, setStoreName] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [unit, setUnit] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("20");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      const [catRes, profRes] = await Promise.all([
        fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories`),
        fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/profile`, { credentials: "include" }),
      ]);
      if (catRes.ok) {
        const json = (await catRes.json()) as { data?: CategoryOption[] };
        if (active && json.data) {
          setCategories(json.data);
          if (json.data[0]?._id) setCategoryId(json.data[0]._id);
        }
      }
      if (profRes.ok) {
        const profJson = (await profRes.json()) as {
          data?: { assignedStoreId?: { name?: string } | null };
        };
        if (active && profJson.data?.assignedStoreId?.name) {
          setStoreName(profJson.data.assignedStoreId.name);
        }
      }
    }
    void loadCategories();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateCategory() {
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      toast.error("Category name must be at least 2 characters");
      return;
    }
    setCreatingCategory(true);
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: trimmed }),
      });
      const json = (await res.json().catch(() => null)) as {
        data?: CategoryOption;
        error?: { message?: string };
      } | null;
      if (!res.ok || !json?.data) {
        toast.error(json?.error?.message ?? "Failed to create category");
        return;
      }
      setCategories((prev) =>
        [...prev, json.data!].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setCategoryId(json.data._id);
      setNewCategoryName("");
      setShowNewCategory(false);
      toast.success(`Category "${json.data.name}" created`);
    } catch {
      toast.error("Unable to create category");
    } finally {
      setCreatingCategory(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("categoryId", categoryId);
      formData.append("unit", unit.trim());
      formData.append("price", price);
      if (discountPrice) formData.append("discountPrice", discountPrice);
      formData.append("stock", stock);
      formData.append("description", description.trim());
      formData.append("isFeatured", String(isFeatured));
      if (imageFile) {
        formData.append("imageFile", imageFile);
      } else if (imageUrl.trim()) {
        formData.append("image", imageUrl.trim());
      }

      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/manager/products`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        toast.error(json?.error?.message ?? "Could not add product");
        return;
      }

      toast.success("Product added to your store!");
      router.push("/dashboard/manager/store");
    } catch {
      toast.error("Unable to add product");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-[12px] border border-border bg-card p-6"
    >
      {storeName && (
        <div className="space-y-1.5">
          <Label htmlFor="prod-store">Store Name</Label>
          <Input
            id="prod-store"
            value={storeName}
            readOnly
            disabled
            className="h-11 rounded-[8px] bg-secondary/50"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prod-name">Product Name</Label>
          <Input
            id="prod-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Fresh Red Tomatoes"
            className="h-11 rounded-[8px]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="prod-category">Category</Label>
            <button
              type="button"
              onClick={() => setShowNewCategory((prev) => !prev)}
              className="cursor-pointer text-[12px] font-semibold text-primary hover:underline"
            >
              {showNewCategory ? "Cancel" : "+ New Category"}
            </button>
          </div>
          <Select value={categoryId} onValueChange={(v) => setCategoryId(v ?? "")}>
            <SelectTrigger id="prod-category" className="w-full">
              <SelectValue placeholder="Select category">
                {categories.find((cat) => cat._id === categoryId)?.name ?? "Select category"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat._id} value={cat._id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {showNewCategory && (
            <div className="mt-2 flex gap-2">
              <Input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g. Organic Honey"
                className="h-9 rounded-[8px]"
              />
              <Button
                type="button"
                size="sm"
                disabled={creatingCategory}
                onClick={handleCreateCategory}
              >
                {creatingCategory ? "Adding..." : "Create"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="prod-unit">Unit</Label>
          <Input
            id="prod-unit"
            required
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="1 kg / 500 ml"
            className="h-11 rounded-[8px]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prod-price">Regular Price (৳)</Label>
          <Input
            id="prod-price"
            type="number"
            required
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="h-11 rounded-[8px]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prod-discount">Discount Price (৳)</Label>
          <Input
            id="prod-discount"
            type="number"
            min={0}
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="Optional"
            className="h-11 rounded-[8px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prod-stock">Stock Quantity</Label>
          <Input
            id="prod-stock"
            type="number"
            required
            min={0}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="h-11 rounded-[8px]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prod-image-file">Upload Image (Cloudinary)</Label>
          <Input
            id="prod-image-file"
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="h-11 rounded-[8px]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prod-image-url">Or Image URL</Label>
        <Input
          id="prod-image-url"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://..."
          className="h-11 rounded-[8px]"
        />
        <ImagePreview
          file={imageFile}
          url={imageUrl}
          alt="Product image preview"
          shape="landscape"
          onClearFile={() => setImageFile(null)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prod-desc">Description</Label>
        <textarea
          id="prod-desc"
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe freshness, origin, and packaging..."
          className="w-full rounded-[8px] border border-border bg-card px-3 py-2 text-[15px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-[14px] text-foreground">
        <input
          type="checkbox"
          checked={isFeatured}
          onChange={(e) => setIsFeatured(e.target.checked)}
          className="h-4 w-4 accent-primary"
        />
        Mark as Featured Product
      </label>

      <Button type="submit" disabled={submitting}>
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Add Product
      </Button>
    </form>
  );
}

export default function AddProductPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["store_manager"]}>
        <DashboardShell role="store_manager" title="Add Product">
          <AddProductBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
