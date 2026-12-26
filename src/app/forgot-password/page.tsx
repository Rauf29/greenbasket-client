"use client";

import { Leaf, Loader2 } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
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
import { publicEnv } from "@/lib/env";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        `${publicEnv.NEXT_PUBLIC_API_URL}/api/auth/request-password-reset`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            redirectTo: `${window.location.origin}/reset-password`,
          }),
        },
      );
      if (!res.ok) {
        toast.error("Could not send password reset request.");
        return;
      }
      setSent(true);
      toast.success("If an account exists for that email, a reset link has been requested.");
    } catch {
      toast.error("Unable to reach the server.");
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
          <CardTitle className="mt-2 text-2xl">Reset Password</CardTitle>
          <CardDescription>
            Enter your account email to request a password reset link
          </CardDescription>
        </CardHeader>

        <CardContent>
          {sent ? (
            <div className="space-y-3 rounded-[8px] bg-secondary p-4 text-center text-[14px] text-foreground">
              <p>
                Reset instructions have been requested for <strong>{email}</strong>.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSent(false);
                  setEmail("");
                }}
              >
                Send to another email
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reset-email">Email Address</Label>
                <Input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Reset Link
              </Button>
            </form>
          )}
        </CardContent>

        <CardFooter className="justify-center">
          <Link
            href="/login"
            onClick={() => {
              setSent(false);
              setEmail("");
            }}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Back to Login
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
