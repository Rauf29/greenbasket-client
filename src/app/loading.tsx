import { Leaf, Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4">
      <div className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-primary">
        <Leaf className="h-7 w-7" />
        <span>GreenBasket</span>
      </div>
      <div className="flex items-center gap-2 text-[15px] text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>Loading fresh groceries...</span>
      </div>
    </div>
  );
}
