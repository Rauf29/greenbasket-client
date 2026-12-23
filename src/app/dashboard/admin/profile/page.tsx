"use client";

import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileEditor } from "@/components/profile-editor";
import { ProtectedRoute } from "@/components/protected-route";

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Admin Profile">
          <ProfileEditor />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
