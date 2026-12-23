"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import {
  authClient,
  getDashboardPathByRole,
  SessionUser,
  UserRole,
} from "@/lib/auth-client";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const user = (session?.user ?? null) as SessionUser | null;
  const isRoleAllowed =
    !allowedRoles || (user?.role ? allowedRoles.includes(user.role) : false);

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!user) {
      const target = pathname ? `?redirect=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${target}`);
      return;
    }

    if (!isRoleAllowed) {
      router.replace(getDashboardPathByRole(user.role));
    }
  }, [isPending, user, isRoleAllowed, pathname, router]);

  if (isPending || !user || !isRoleAllowed) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        <p className="text-sm font-medium">Checking your session...</p>
      </div>
    );
  }

  return <>{children}</>;
}
