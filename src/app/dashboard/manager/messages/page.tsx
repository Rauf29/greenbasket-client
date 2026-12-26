"use client";

import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { MessagesBoard } from "@/components/messages-board";
import { ProtectedRoute } from "@/components/protected-route";

export default function ManagerMessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ProtectedRoute allowedRoles={["store_manager"]}>
        <DashboardShell role="store_manager" title="Messages">
          <MessagesBoard role="store_manager" />
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
