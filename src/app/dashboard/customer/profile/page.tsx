"use client";

import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileEditor } from "@/components/profile-editor";
import { ProtectedRoute } from "@/components/protected-route";

export default function CustomerProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute>
        <DashboardShell role="customer" title="My Profile">
          <ProfileEditor />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
