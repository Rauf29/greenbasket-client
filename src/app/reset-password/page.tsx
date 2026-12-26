"use client";

import { CheckCircle2, Eye, EyeOff, Leaf, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { toast } from "sonner";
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
import { authClient } from "@/lib/auth-client";
import { checkPasswordStrength } from "@/lib/password";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const passwordChecks = checkPasswordStrength(newPassword);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validation = checkPasswordStrength(newPassword);
    if (!validation.isValid) {
      toast.error("Password must be at least 6 chars with uppercase and lowercase letters.");
      return;
    }
    if (!token) {
      toast.error("Missing or invalid reset token.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.resetPassword({
        newPassword,
        token,
      });
      if (error) {
        toast.error(error.message ?? "Could not reset password.");
        return;
      }
      toast.success("Password reset successfully! Please log in.");
      router.replace("/login");
    } catch {
      toast.error("Unable to reset password.");
    } finally {
      setSubmitting(false);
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
          <CardTitle className="mt-2 text-2xl">Set New Password</CardTitle>
          <CardDescription>Choose a new password for your GreenBasket account</CardDescription>
        </CardHeader>

        <CardContent>
          {!token ? (
            <div className="rounded-[8px] bg-secondary p-4 text-center text-[14px] text-foreground">
              Invalid or missing reset link. Please request a new reset link.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="new-password">New Password</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 chars, upper & lowercase"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {newPassword.length > 0 && (
                  <ul className="space-y-1 pt-1 text-xs">
                    {[
                      { ok: passwordChecks.hasMinLength, label: "At least 6 characters" },
                      { ok: passwordChecks.hasUppercase, label: "At least one uppercase letter" },
                      { ok: passwordChecks.hasLowercase, label: "At least one lowercase letter" },
                    ].map((rule) => (
                      <li
                        key={rule.label}
                        className={`flex items-center gap-1.5 ${
                          rule.ok ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {rule.ok ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </Button>
            </form>
          )}
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Back to Login
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
