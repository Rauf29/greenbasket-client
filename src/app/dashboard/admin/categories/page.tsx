"use client";

import { Loader2, Tag, Trash2 } from "lucide-react";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { ImagePreview } from "@/components/image-preview";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicEnv } from "@/lib/env";

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
}

function AdminCategoriesBody() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  async function refreshCategories() {
    const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories`);
    if (res.ok) {
      const json = (await res.json()) as { data?: CategoryItem[] };
      setCategories(json.data ?? []);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories`);
        if (active && res.ok) {
          const json = (await res.json()) as { data?: CategoryItem[] };
          setCategories(json.data ?? []);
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

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreating(true);
    try {
      let resolvedImage = imageUrl.trim();
      if (imageFile) {
        const fd = new FormData();
        fd.append("imageFile", imageFile);
        const upRes = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/upload/image`, {
          method: "POST",
          body: fd,
        });
        const upJson = (await upRes.json().catch(() => null)) as {
          data?: { url?: string };
          error?: { message?: string };
        } | null;
        if (!upRes.ok || !upJson?.data?.url) {
          toast.error(upJson?.error?.message ?? "Failed to upload category image");
          return;
        }
        resolvedImage = upJson.data.url;
      }

      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
          image: resolvedImage || undefined,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Failed to create category");
        return;
      }
      toast.success("Category created");
      setName("");
      setDescription("");
      setImageUrl("");
      setImageFile(null);
      await refreshCategories();
    } catch {
      toast.error("Unable to create category");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/categories/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Failed to delete category");
        return;
      }
      toast.success("Category deleted");
      await refreshCategories();
    } catch {
      toast.error("Unable to delete category");
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="max-w-2xl space-y-4 rounded-[12px] border border-border bg-card p-6"
      >
        <h2 className="text-[18px] font-bold text-foreground">Create New Category</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Honey"
              className="h-11 rounded-[8px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-desc">Description (optional)</Label>
            <Input
              id="cat-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description"
              className="h-11 rounded-[8px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cat-file">Upload Image (Cloudinary, optional)</Label>
            <Input
              id="cat-file"
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              className="h-11 rounded-[8px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-url">Or Image URL (optional)</Label>
            <Input
              id="cat-url"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="h-11 rounded-[8px]"
            />
          </div>
        </div>

        <ImagePreview
          file={imageFile}
          url={imageUrl}
          alt="Category preview"
          shape="landscape"
          onClearFile={() => setImageFile(null)}
        />

        <Button type="submit" disabled={creating}>
          {creating && <Loader2 className="h-4 w-4 animate-spin" />}
          Create Category
        </Button>
      </form>

      {categories.length === 0 ? (
        <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card p-8 text-[15px] text-muted-foreground">
          <Tag className="h-5 w-5 text-primary" />
          <span>No categories found.</span>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
          <table className="w-full min-w-[540px] text-left text-[14px]">
            <thead className="border-b border-border bg-background text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Slug</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="px-4 py-3 font-semibold">{cat.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{cat.slug}</td>
                  <td className="px-4 py-3">
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(cat._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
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

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Categories">
          <AdminCategoriesBody />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
