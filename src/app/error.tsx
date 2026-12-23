"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="max-w-md space-y-4 rounded-[12px] border border-border bg-card p-8">
        <p className="text-[14px] font-semibold text-destructive">Unexpected Error</p>
        <h1 className="text-[28px] font-bold leading-[1.2] text-foreground">
          Something went wrong
        </h1>
        <p className="text-[15px] text-muted-foreground">
          An unexpected error occurred while loading this page. Please try again.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button type="button" onClick={reset}>
            Try Again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
