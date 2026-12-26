"use client";

import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { MessagesBoard } from "@/components/messages-board";
import { ProtectedRoute } from "@/components/protected-route";

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell role="admin" title="Messages">
          <MessagesBoard role="admin" />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
