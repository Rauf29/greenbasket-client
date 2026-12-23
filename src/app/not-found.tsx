import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="max-w-md space-y-4 rounded-[12px] border border-border bg-card p-8">
        <p className="text-[14px] font-semibold text-primary">404 — Page Not Found</p>
        <h1 className="text-[28px] font-bold leading-[1.2] text-foreground">
          We could not find that page
        </h1>
        <p className="text-[15px] text-muted-foreground">
          The page you are looking for may have been moved or does not exist.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className={buttonVariants({ variant: "default" })}>
            Back to Home
          </Link>
          <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
            Browse Shop
          </Link>
        </div>
      </div>
    </main>
  );
}
