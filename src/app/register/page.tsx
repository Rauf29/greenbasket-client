"use client";

import { CheckCircle2, Eye, EyeOff, Leaf, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { ImagePreview } from "@/components/image-preview";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/lib/auth-client";
import { publicEnv } from "@/lib/env";
import { checkPasswordStrength } from "@/lib/password";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "store_manager">("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordCheck = checkPasswordStrength(password);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmittedOnce(true);

    if (!passwordCheck.isValid) {
      toast.error(passwordCheck.errors[0] ?? "Please meet all password requirements.");
      return;
    }

    setIsSubmitting(true);
    try {
      let resolvedImage = photoUrl.trim() || undefined;
      if (photoFile) {
        const fd = new FormData();
        fd.append("imageFile", photoFile);
        const upRes = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/api/upload/image`, {
          method: "POST",
          body: fd,
        });
        const upJson = (await upRes.json().catch(() => null)) as {
          data?: { url?: string };
          error?: { message?: string };
        } | null;
        if (!upRes.ok || !upJson?.data?.url) {
          toast.error(upJson?.error?.message ?? "Could not upload profile photo.");
          return;
        }
        resolvedImage = upJson.data.url;
      }

      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        image: resolvedImage,
        role,
      };

      const { error } = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0],
      );

      if (error) {
        toast.error(error.message ?? "Registration failed. Please try again.");
        return;
      }

      setName("");
      setEmail("");
      setPassword("");
      setPhotoUrl("");
      setPhotoFile(null);
      toast.success("Account created! Please log in to continue.");
      router.replace("/login");
    } catch {
      toast.error("Something went wrong during registration.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
      });
    } catch {
      toast.error("Google sign-in could not be started.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md border-border">
        <CardHeader className="text-center">
          <Link
            href="/"
            className="mx-auto inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-xl font-bold text-primary"
          >
            <Leaf className="h-6 w-6" />
            <span>GreenBasket</span>
          </Link>
          <CardTitle className="mt-2 text-2xl">Create your account</CardTitle>
          <CardDescription>
            Join as a customer or register to manage your grocery store
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Abdur Rauf"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="photoFile">
                Profile Photo <span className="text-xs text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="photoFile"
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              />
              <Input
                id="photoUrl"
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Or paste photo URL (https://...)"
              />
              <ImagePreview
                file={photoFile}
                url={photoUrl}
                alt="Profile photo preview"
                shape="circle"
                onClearFile={() => setPhotoFile(null)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="role">Account Role</Label>
              <Select
                value={role}
                onValueChange={(value) =>
                  setRole((value as "customer" | "store_manager") ?? "customer")
                }
              >
                <SelectTrigger id="role" className="w-full">
                  <SelectValue placeholder="Normal User (Customer)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Normal User (Customer)</SelectItem>
                  <SelectItem value="store_manager">Store Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 chars, upper & lowercase"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {(password.length > 0 || submittedOnce) && (
                <ul className="mt-2 space-y-1 text-xs">
                  <li
                    className={`flex items-center gap-1.5 ${
                      passwordCheck.hasMinLength
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-destructive"
                    }`}
                  >
                    {passwordCheck.hasMinLength ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    At least 6 characters
                  </li>
                  <li
                    className={`flex items-center gap-1.5 ${
                      passwordCheck.hasUppercase
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-destructive"
                    }`}
                  >
                    {passwordCheck.hasUppercase ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    At least one uppercase letter
                  </li>
                  <li
                    className={`flex items-center gap-1.5 ${
                      passwordCheck.hasLowercase
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-destructive"
                    }`}
                  >
                    {passwordCheck.hasLowercase ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    At least one lowercase letter
                  </li>
                </ul>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Register
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs uppercase text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button type="button" variant="outline" onClick={handleGoogleLogin} className="w-full">
            Continue with Google
          </Button>
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
