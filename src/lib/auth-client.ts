import { createAuthClient } from "better-auth/react";
import { publicEnv } from "./env";

export type UserRole = "admin" | "store_manager" | "customer";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: UserRole;
  isActive?: boolean;
  assignedStoreId?: string | null;
}

export const authClient = createAuthClient({
  baseURL: publicEnv.NEXT_PUBLIC_API_URL,
  fetchOptions: {
    credentials: "include",
  },
});

export function getDashboardPathByRole(role?: string): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "store_manager") return "/dashboard/manager";
  return "/dashboard/customer";
}
