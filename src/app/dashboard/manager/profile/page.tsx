"use client";

import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileEditor } from "@/components/profile-editor";
import { ProtectedRoute } from "@/components/protected-route";

export default function ManagerProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["store_manager"]}>
        <DashboardShell role="store_manager" title="Manager Profile">
          <ProfileEditor />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
