"use client";

import { Loader2, User } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { ImagePreview } from "@/components/image-preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicEnv } from "@/lib/env";

interface UserProfileData {
  name: string;
  email: string;
  image?: string;
  role: string;
  assignedStoreId?: { name?: string; address?: string } | null;
}

export function ProfileEditor() {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/profile`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { data?: UserProfileData };
        if (active && json.data) {
          setProfile(json.data);
          setName(json.data.name ?? "");
          setImage(json.data.image ?? "");
        }
      } catch {
        if (active) toast.error("Failed to load profile");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      let resolvedImage = photoUrlInput.trim() || image.trim();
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
          toast.error(upJson?.error?.message ?? "Failed to upload photo");
          return;
        }
        resolvedImage = upJson.data.url;
        setImage(resolvedImage);
        setImageFile(null);
      } else if (photoUrlInput.trim()) {
        setImage(resolvedImage);
        setPhotoUrlInput("");
      }

      const res = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: name.trim(), image: resolvedImage }),
      });

      const json = (await res.json().catch(() => null)) as {
        data?: UserProfileData;
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        toast.error(json?.error?.message ?? "Failed to update profile");
        return;
      }

      if (json?.data) setProfile(json.data);
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Unable to save profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-[12px] border border-border bg-card" />;
  }

  return (
    <div className="max-w-xl rounded-[12px] border border-border bg-card p-6">
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-primary">
          {image ? (
            <img src={image} alt={name} className="h-full w-full object-cover" />
          ) : (
            <User className="h-7 w-7" />
          )}
        </div>
        <div>
          <h2 className="text-[20px] font-bold text-foreground">{profile?.name}</h2>
          <p className="text-[14px] text-muted-foreground">{profile?.email}</p>
          <p className="text-[12px] font-semibold uppercase text-primary">
            {profile?.role?.replace("_", " ")}
          </p>
        </div>
      </div>

      {profile?.assignedStoreId?.name && (
        <div className="mb-5 rounded-[8px] bg-secondary p-3 text-[14px] text-foreground">
          Assigned Store: <strong>{profile.assignedStoreId.name}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Full Name</Label>
          <Input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 rounded-[8px]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-file">Profile Photo</Label>
          <Input
            id="profile-file"
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="h-11 rounded-[8px]"
          />
          <ImagePreview
            file={imageFile}
            url={photoUrlInput}
            alt="New profile photo preview"
            shape="circle"
            onClearFile={() => setImageFile(null)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-image">Or Paste Photo URL (optional)</Label>
          <Input
            id="profile-image"
            type="url"
            value={photoUrlInput}
            onChange={(e) => setPhotoUrlInput(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="h-11 rounded-[8px]"
          />
        </div>

        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Profile
        </Button>
      </form>
    </div>
  );
}
